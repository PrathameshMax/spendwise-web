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

// '₹4,900': the user's currency, whole units
export function formatMoney(amount, currency) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
