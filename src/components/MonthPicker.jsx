import { currentMonth, monthLabel, shiftMonth } from '../format';

// ‹ December 2026 ›; it stops at this month, since nothing can be dated in the future
export default function MonthPicker({ month, onChange }) {
  return (
    <div className="month-picker">
      <button
        type="button"
        className="button button-secondary"
        aria-label="Previous month"
        onClick={() => onChange(shiftMonth(month, -1))}
      >
        ‹
      </button>
      <span className="month-label">{monthLabel(month)}</span>
      <button
        type="button"
        className="button button-secondary"
        aria-label="Next month"
        disabled={month >= currentMonth()}
        onClick={() => onChange(shiftMonth(month, 1))}
      >
        ›
      </button>
    </div>
  );
}
