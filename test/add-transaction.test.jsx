import { fireEvent, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { dayLabel, today } from '../src/format';
import { aliceApi, categories, json, openApp, signedIn } from './helpers.jsx';

// Alice's API; a POST to the transactions gets answer(the JSON sent)
function withPost(answer) {
  const api = aliceApi();
  return (path, init) => (init?.method === 'POST' ? answer(JSON.parse(init.body)) : api(path));
}

// Every POST sent so far
const posts = () => fetch.mock.calls.filter(([, init]) => init?.method === 'POST');

// Fills in a Dining expense of the given amount, dated today, and presses Add
async function addDining(amount) {
  fireEvent.change(await screen.findByLabelText('Category'), { target: { value: 'c-dining' } });
  fireEvent.change(screen.getByLabelText('Amount (INR)'), { target: { value: amount } });
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: ' Chai and samosa ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
}

test('a new expense is sent with the CSRF token, and then shows in the list', async () => {
  document.cookie = 'XSRF-TOKEN=token-123';
  const saved = [];
  signedIn((path, init) => {
    if (init?.method === 'POST') {
      const sent = JSON.parse(init.body);
      saved.push({ id: 't1', categoryName: categories.find((c) => c.id === sent.categoryId).name, ...sent });
      return json(saved[0], 201);
    }
    return aliceApi(undefined, undefined, { content: saved, totalElements: saved.length })(path);
  });
  openApp('/transactions');
  await addDining('450');
  await screen.findByText(`Saved ₹450 on ${dayLabel(today())}.`);
  await screen.findByRole('cell', { name: 'Chai and samosa' });
  const [[url, init]] = posts();
  expect(new URL(url).pathname).toBe('/api/v1/transactions');
  expect(init.headers['X-XSRF-TOKEN']).toBe('token-123');
  expect(init.headers['Content-Type']).toBe('application/json');
  expect(JSON.parse(init.body)).toEqual({
    categoryId: 'c-dining',
    amount: 450,
    type: 'EXPENSE',
    description: 'Chai and samosa',
    transactionDate: today(),
    currency: 'INR',
  });
  expect(screen.getByLabelText('Amount (INR)').value).toBe('');
});

test('nothing is sent without a category, an amount above 0 and a date up to today', async () => {
  signedIn(withPost(() => json(null, 500)));
  openApp('/transactions');
  fireEvent.click(await screen.findByRole('button', { name: 'Add' }));
  await screen.findByText('Not saved. Choose a category.');
  await addDining('0');
  await screen.findByText('Not saved. Enter an amount above 0.');
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: today(tomorrow) } });
  await addDining('450');
  await screen.findByText('Not saved. Choose a date, today or earlier.');
  expect(posts()).toHaveLength(0);
});

test("a refused transaction shows the service's reason and reference, and keeps what was typed", async () => {
  signedIn(withPost(() => json({ title: 'Bad Request', detail: 'Invalid request content.' }, 400, { 'X-Correlation-ID': 'req-7' })));
  openApp('/transactions');
  await addDining('450');
  await screen.findByText(/Not saved\. Bad Request: Invalid request content\./);
  expect(screen.getByText('req-7')).toBeTruthy();
  expect(screen.getByLabelText('Amount (INR)').value).toBe('450');
});

test('a 403 or an ended session says what to do next', async () => {
  const answers = [json(null, 403), json(null, 401)];
  signedIn(withPost(() => answers.shift()));
  openApp('/transactions');
  await addDining('450');
  await screen.findByText('Not saved. The change was refused (403). Reload the page and try again.');
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
  await screen.findByText('Not saved. Your session has ended. Sign in again, then add it.');
});
