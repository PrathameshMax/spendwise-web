import { expect, test } from 'vitest';
import { currentMonth, formatMoney, monthLabel, shiftMonth } from '../src/format';

test('months move across the year boundary', () => {
  expect(shiftMonth('2027-01', -1)).toBe('2026-12');
  expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  expect(shiftMonth('2027-03', -14)).toBe('2026-01');
});

test('this month comes from the calendar date given', () => {
  expect(currentMonth(new Date(2027, 0, 1))).toBe('2027-01');
  expect(currentMonth(new Date(2026, 11, 31))).toBe('2026-12');
});

test('months and money read the Indian way', () => {
  expect(monthLabel('2026-12')).toBe('December 2026');
  expect(formatMoney(85000, 'INR')).toBe('₹85,000');
  expect(formatMoney(150000, 'INR')).toBe('₹1,50,000');
});
