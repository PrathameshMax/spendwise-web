import { fireEvent, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { currentMonth, monthLabel, shiftMonth } from '../src/format';
import { aliceApi, json, openApp, signedIn } from './helpers.jsx';

const december = {
  totalSpent: 12400,
  totalIncome: 85000,
  expenseCount: 11,
  categories: [
    { category: 'Groceries', amount: 7500, count: 4, sharePercent: 60.5 },
    { category: 'Dining', amount: 4900, count: 7, sharePercent: 39.5 },
  ],
};

// Alice's API; a POST to the budgets gets answer(the JSON sent)
function withPost(answer) {
  const api = aliceApi();
  return (path, init) => (init?.method === 'POST' ? answer(JSON.parse(init.body)) : api(path));
}

// Every POST sent so far
const posts = () => fetch.mock.calls.filter(([, init]) => init?.method === 'POST');

// Fills in a Dining budget with the given limit and presses Add budget
async function addDining(limit) {
  fireEvent.change(await screen.findByLabelText('Category'), { target: { value: 'Dining' } });
  fireEvent.change(screen.getByLabelText('Limit (INR)'), { target: { value: limit } });
  fireEvent.click(screen.getByRole('button', { name: 'Add budget' }));
}

test("the month's budgets show spent against each limit, the one over in red", async () => {
  signedIn(aliceApi(december, [{ category: 'Groceries', cappedAmount: 8000 }, { category: 'Dining', cappedAmount: 3000 }]));
  openApp('/budgets');
  const dining = await screen.findByText('₹4,900 of ₹3,000');
  expect(dining.closest('li').className).toBe('over');
  expect(screen.getByText('₹7,500 of ₹8,000').closest('li').className).toBe('');
});

test('a new budget is sent for the month shown, with the CSRF token, and then listed', async () => {
  document.cookie = 'XSRF-TOKEN=token-123';
  const budgets = [];
  const api = aliceApi(undefined, budgets);
  signedIn((path, init) => {
    if (init?.method === 'POST') {
      budgets.push({ id: 'b1', ...JSON.parse(init.body) });
      return json(budgets[0], 201);
    }
    return api(path);
  });
  openApp('/budgets');
  fireEvent.click(await screen.findByRole('button', { name: 'Previous month' }));
  const previous = shiftMonth(currentMonth(), -1);
  await screen.findByText(`Add a budget for ${monthLabel(previous)}`);
  await addDining('3000');
  await screen.findByText(`Saved: Dining, ₹3,000 for ${monthLabel(previous)}.`);
  await screen.findByText('₹0 of ₹3,000');
  const [[url, init]] = posts();
  expect(new URL(url).pathname).toBe('/api/v1/budgets');
  expect(init.headers['X-XSRF-TOKEN']).toBe('token-123');
  expect(JSON.parse(init.body)).toEqual({ category: 'Dining', cappedAmount: 3000, periodMonth: previous });
});

test('a second budget for the same category and month says it already has one', async () => {
  signedIn(withPost(() => json({ title: 'Conflict', detail: 'Budget already exists' }, 409)));
  openApp('/budgets');
  await addDining('3000');
  await screen.findByText(`Not saved. Dining already has a budget for ${monthLabel(currentMonth())}.`);
});

test('nothing is sent without a category and a limit above 0', async () => {
  signedIn(withPost(() => json(null, 500)));
  openApp('/budgets');
  fireEvent.click(await screen.findByRole('button', { name: 'Add budget' }));
  await screen.findByText('Not saved. Choose a category.');
  await addDining('');
  await screen.findByText('Not saved. Enter a limit above 0.');
  expect(posts()).toHaveLength(0);
});
