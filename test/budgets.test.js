import { expect, test } from 'vitest';
import { budgetProgress } from '../src/budgets';

const categories = [
  { category: 'Groceries', amount: 7500 },
  { category: 'Dining', amount: 4900 },
];

test('spent is matched to each budget by category name, and is 0 with no spending', () => {
  const progress = budgetProgress(
    [
      { category: 'Groceries', cappedAmount: 8000 },
      { category: 'Transport', cappedAmount: 2500 },
    ],
    categories,
  );
  expect(progress).toEqual([
    { category: 'Groceries', limit: 8000, spent: 7500, percent: 94, over: false },
    { category: 'Transport', limit: 2500, spent: 0, percent: 0, over: false },
  ]);
});

test('only spending above the limit counts as over, and the most used comes first', () => {
  const progress = budgetProgress(
    [
      { category: 'Groceries', cappedAmount: 7500 },
      { category: 'Dining', cappedAmount: 3000 },
    ],
    categories,
  );
  expect(progress.map((b) => [b.category, b.percent, b.over])).toEqual([
    ['Dining', 163, true],
    ['Groceries', 100, false],
  ]);
});
