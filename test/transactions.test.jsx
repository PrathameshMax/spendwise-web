import { fireEvent, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { currentMonth, monthLabel, monthRange, shiftMonth } from '../src/format';
import { aliceApi, openApp, signedIn } from './helpers.jsx';

const december = {
  content: [
    { id: 't3', transactionDate: '2026-12-26', description: 'Swiggy', categoryName: 'Dining', amount: 900, currency: 'INR', type: 'EXPENSE' },
    { id: 't2', transactionDate: '2026-12-02', description: 'BigBasket order', categoryName: 'Groceries', amount: 1850, currency: 'INR', type: 'EXPENSE' },
    { id: 't1', transactionDate: '2026-12-01', description: 'Salary', categoryName: 'Salary', amount: 85000, currency: 'INR', type: 'INCOME' },
  ],
  totalElements: 3,
};

// The query string of the last transactions call
const lastQuery = () =>
  new URL(fetch.mock.calls.map(([url]) => url).filter((url) => url.includes('/api/v1/transactions?')).at(-1)).searchParams;

test("the month's transactions list newest first, income with a plus and expenses with a minus", async () => {
  signedIn(aliceApi(undefined, undefined, december));
  openApp('/transactions');
  await screen.findByText('Swiggy');
  const rows = screen.getAllByRole('row').map((row) => row.textContent);
  expect(rows).toEqual([
    'DateDescriptionCategoryAmount',
    '26 DecSwiggyDining−₹900',
    '2 DecBigBasket orderGroceries−₹1,850',
    '1 DecSalarySalary+₹85,000',
  ]);
});

test('it asks for the whole month, newest first, 50 to a page', async () => {
  signedIn(aliceApi(undefined, undefined, december));
  openApp('/transactions');
  await screen.findByText('Swiggy');
  const { from, to } = monthRange(currentMonth());
  expect(lastQuery().get('fromDate')).toBe(from);
  expect(lastQuery().get('toDate')).toBe(to);
  expect(lastQuery().getAll('sort')).toEqual(['transactionDate,desc', 'createdAt,desc']);
  expect(lastQuery().get('size')).toBe('50');
});

test('the month picker asks for the previous month', async () => {
  signedIn(aliceApi());
  openApp('/transactions');
  await screen.findByText(`No transactions in ${monthLabel(currentMonth())}.`);
  fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
  const previous = shiftMonth(currentMonth(), -1);
  await screen.findByText(`No transactions in ${monthLabel(previous)}.`);
  expect(lastQuery().get('fromDate')).toBe(monthRange(previous).from);
});

test('a month with more than one page says how many it shows', async () => {
  signedIn(aliceApi(undefined, undefined, { ...december, totalElements: 60 }));
  openApp('/transactions');
  await screen.findByText('Showing 3 of 60.');
});
