import { formatMoney, monthLabel } from '../format';

// Spent against each budget, most used first, in red once over (progress from budgetProgress)
export default function BudgetBars({ progress, month, currency }) {
  if (progress.length === 0) {
    return <p className="muted">No budgets for {monthLabel(month)}.</p>;
  }
  const money = (amount) => formatMoney(amount, currency);
  return (
    <ul className="bars">
      {progress.map((b) => (
        <li key={b.category} className={b.over ? 'over' : undefined}>
          <span>{b.category}</span>
          <span>
            {money(b.spent)} of {money(b.limit)}
          </span>
          <div className="bar">
            <div style={{ width: `${Math.min(b.percent, 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
