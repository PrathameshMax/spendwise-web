import { useState } from 'react';
import ApiData from '../components/ApiData.jsx';
import MonthPicker from '../components/MonthPicker.jsx';
import StatusBanner from '../components/StatusBanner.jsx';
import { budgetProgress } from '../budgets';
import { currentMonth, formatMoney, monthLabel } from '../format';
import { useSession } from '../session.jsx';
import useApi from '../useApi';
import usePageTitle from '../usePageTitle';

export default function DashboardPage() {
  usePageTitle('Dashboard');
  const { user } = useSession();
  const [month, setMonth] = useState(currentMonth());
  // All three calls start at once; the profile gives the currency to show amounts in
  const profile = useApi('/api/v1/users/me');
  const insights = useApi(`/api/v1/transactions/insights/monthly?month=${month}`);
  const budgets = useApi(`/api/v1/budgets/summary?periodMonth=${month}`);
  return (
    <section className="card">
      <div className="card-head">
        <h2>Dashboard</h2>
        <MonthPicker month={month} onChange={setMonth} />
      </div>
      <p>Signed in as {user.name}.</p>
      <ApiData api={profile}>
        {(me) => (
          <ApiData api={insights}>
            {(data) => (
              <MonthSummary data={data} budgets={budgets} month={month} currency={me.preferredCurrency} />
            )}
          </ApiData>
        )}
      </ApiData>
    </section>
  );
}

// The month's totals, its budgets, then what went to each category, largest first (the API's order).
// If budget-service is down, only the budgets part shows the error; the rest of the month still shows.
function MonthSummary({ data, budgets, month, currency }) {
  const money = (amount) => formatMoney(amount, currency);
  const progress = budgets.data ? budgetProgress(budgets.data, data.categories) : [];
  const over = progress.filter((b) => b.over);
  return (
    <>
      {over.length > 0 ? (
        <StatusBanner tone="warning" title={`Over budget in ${monthLabel(month)}`}>
          {over.map((b) => (
            <p key={b.category}>
              {b.category}: {money(b.spent)} spent of {money(b.limit)}, {money(b.spent - b.limit)} over.
            </p>
          ))}
        </StatusBanner>
      ) : null}
      <dl className="tiles">
        <div>
          <dt>Spent</dt>
          <dd>{money(data.totalSpent)}</dd>
        </div>
        <div>
          <dt>Income</dt>
          <dd>{money(data.totalIncome)}</dd>
        </div>
        <div>
          <dt>Expenses</dt>
          <dd>{data.expenseCount}</dd>
        </div>
      </dl>
      <h3>Budgets</h3>
      <ApiData api={budgets}>
        {() =>
          progress.length === 0 ? (
            <p className="muted">No budgets for {monthLabel(month)}.</p>
          ) : (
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
          )
        }
      </ApiData>
      <h3>Spending by category</h3>
      {data.categories.length === 0 ? (
        <p className="muted">No spending in {monthLabel(month)}.</p>
      ) : (
        <ul className="bars">
          {data.categories.map((c) => (
            <li key={c.category}>
              <span>{c.category}</span>
              <span>
                {money(c.amount)} · {c.sharePercent}%
              </span>
              <div className="bar">
                <div style={{ width: `${c.sharePercent}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
