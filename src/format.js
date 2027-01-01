// Months are 'YYYY-MM' strings, the format the APIs take.
const pad = (n) => String(n).padStart(2, '0');

// This month, by the browser's calendar
export function currentMonth(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
}

// The month delta months away: shiftMonth('2027-01', -1) is '2026-12'
export function shiftMonth(month, delta) {
  const [year, mon] = month.split('-').map(Number);
  const date = new Date(year, mon - 1 + delta, 1);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

// 'December 2026'
export function monthLabel(month) {
  const [year, mon] = month.split('-').map(Number);
  return new Date(year, mon - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

// '₹4,900', or '₹450.50' when there are paise: the user's currency
export function formatMoney(amount, currency) {
  const decimals = Number.isInteger(amount) ? 0 : 2;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

// The first and last day of a month: monthRange('2028-02') is { from: '2028-02-01', to: '2028-02-29' }
export function monthRange(month) {
  const [year, mon] = month.split('-').map(Number);
  const lastDay = new Date(year, mon, 0).getDate();
  return { from: `${month}-01`, to: `${month}-${pad(lastDay)}` };
}

// '4 Dec' for '2026-12-04', read as a calendar date with no time zone shift
export function dayLabel(date) {
  const [year, mon, day] = date.split('-').map(Number);
  return new Date(year, mon - 1, day).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

// Today by the browser's calendar, in the API's date format: '2027-01-01'
export function today(now = new Date()) {
  return `${currentMonth(now)}-${pad(now.getDate())}`;
}
