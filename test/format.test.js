import { expect, test } from 'vitest';
import { currentMonth, dayLabel, formatMoney, monthLabel, monthRange, shiftMonth, today } from '../src/format';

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

test('a month runs from the 1st to its last day, leap years included', () => {
  expect(monthRange('2026-12')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
  expect(monthRange('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
});

test('a date reads as day and short month', () => {
  expect(dayLabel('2026-12-04')).toBe('4 Dec');
});

test("today is the browser's calendar date in the API's format", () => {
  expect(today(new Date(2027, 0, 5))).toBe('2027-01-05');
});

test('an amount with paise shows them, a whole amount does not', () => {
  expect(formatMoney(450.5, 'INR')).toBe('₹450.50');
  expect(formatMoney(4900, 'INR')).toBe('₹4,900');
});
