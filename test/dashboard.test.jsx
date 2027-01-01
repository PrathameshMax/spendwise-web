import { fireEvent, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { currentMonth, monthLabel, shiftMonth } from '../src/format';
import { aliceApi, json, openApp, signedIn } from './helpers.jsx';

const INSIGHTS = '/api/v1/transactions/insights/monthly';
const BUDGETS = '/api/v1/budgets/summary';

const december = {
  totalSpent: 22704,
  totalIncome: 85000,
  expenseCount: 25,
  categories: [
    { category: 'Groceries', amount: 7500, count: 4, sharePercent: 33 },
    { category: 'Dining', amount: 4900, count: 7, sharePercent: 21.6 },
  ],
};

const decemberBudgets = [
  { category: 'Groceries', cappedAmount: 8000 },
  { category: 'Dining', cappedAmount: 3000 },
  { category: 'Transport', cappedAmount: 2500 },
];

// The month asked for in each insights call so far
const requestedMonths = () =>
  fetch.mock.calls.map(([url]) => new URL(url).searchParams.get('month')).filter(Boolean);

test("the dashboard shows the month's totals and spending by category", async () => {
  signedIn(aliceApi(december));
  openApp('/dashboard');
  await screen.findByText('₹22,704');
  expect(screen.getByText('₹85,000')).toBeTruthy();
  expect(screen.getByText('25')).toBeTruthy();
  expect(screen.getByText('₹4,900 · 21.6%')).toBeTruthy();
});

test('a month with no spending says so', async () => {
  signedIn(aliceApi());
  openApp('/dashboard');
  await screen.findByText(`No spending in ${monthLabel(currentMonth())}.`);
});

test('each budget shows spent against its limit, and the one over budget is called out', async () => {
  signedIn(aliceApi(december, decemberBudgets));
  openApp('/dashboard');
  await screen.findByText('₹4,900 of ₹3,000');
  expect(screen.getByText('₹7,500 of ₹8,000')).toBeTruthy();
  expect(screen.getByText('₹0 of ₹2,500')).toBeTruthy();
  expect(screen.getByText(`Over budget in ${monthLabel(currentMonth())}`)).toBeTruthy();
  expect(screen.getByText('Dining: ₹4,900 spent of ₹3,000, ₹1,900 over.')).toBeTruthy();
  expect(screen.queryByText(/Groceries: /)).toBeNull();
});

test('a month with no budgets says so, with no alert', async () => {
  signedIn(aliceApi(december));
  openApp('/dashboard');
  await screen.findByText(`No budgets for ${monthLabel(currentMonth())}.`);
  expect(screen.queryByText(/Over budget/)).toBeNull();
});

test('with budget-service down, the month still shows and only the budgets say so', async () => {
  let budgetCalls = 0;
  const api = aliceApi(december, decemberBudgets);
  signedIn((path) =>
    path === BUDGETS && ++budgetCalls === 1
      ? json({ title: 'Service Unavailable', detail: 'budget-service is down' }, 503)
      : api(path),
  );
  openApp('/dashboard');
  await screen.findByText(/budget-service is down/);
  expect(screen.getByText('₹22,704')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  await screen.findByText('₹4,900 of ₹3,000');
});

test('the month picker loads the previous month and stops at this one', async () => {
  signedIn(aliceApi(december));
  openApp('/dashboard');
  await screen.findByText('₹22,704');
  expect(screen.getByRole('button', { name: 'Next month' }).disabled).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
  const previous = shiftMonth(currentMonth(), -1);
  await screen.findByText(monthLabel(previous));
  expect(requestedMonths().at(-1)).toBe(previous);
  fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
  await screen.findByText(monthLabel(currentMonth()));
  expect(requestedMonths().at(-1)).toBe(currentMonth());
});

test('a service error reads clearly, shows its reference, and Retry recovers', async () => {
  let insightCalls = 0;
  const api = aliceApi(december);
  signedIn((path) =>
    path === INSIGHTS && ++insightCalls === 1
      ? json({ title: 'Service Unavailable', detail: 'transaction-service is down' }, 503, { 'X-Correlation-ID': 'abc123' })
      : api(path),
  );
  openApp('/dashboard');
  await screen.findByText('Could not load this');
  expect(screen.getByText(/transaction-service is down/)).toBeTruthy();
  expect(screen.getByText('abc123')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  await screen.findByText('₹22,704');
});

test('an ended session asks to sign in again', async () => {
  signedIn(() => json(null, 401));
  openApp('/dashboard');
  await screen.findByText('Your session has ended');
  expect(screen.getByRole('button', { name: 'Sign in again' })).toBeTruthy();
});

test('the gateway going away mid-session shows the unreachable message', async () => {
  signedIn(() => {
    throw new TypeError('Failed to fetch');
  });
  openApp('/dashboard');
  await screen.findByText(/Cannot reach the API gateway/);
});

test("the gateway's own 500 shows its requestId as the reference", async () => {
  const api = aliceApi(december);
  signedIn((path) =>
    path === INSIGHTS ? json({ status: 500, error: 'Internal Server Error', requestId: 'cabc091e-92' }, 500) : api(path),
  );
  openApp('/dashboard');
  await screen.findByText('cabc091e-92');
});
