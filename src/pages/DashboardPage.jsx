import { useState } from 'react';
import ApiData from '../components/ApiData.jsx';
import MonthPicker from '../components/MonthPicker.jsx';
import { currentMonth, formatMoney, monthLabel } from '../format';
import { useSession } from '../session.jsx';
import useApi from '../useApi';
import usePageTitle from '../usePageTitle';

export default function DashboardPage() {
  usePageTitle('Dashboard');
  const { user } = useSession();
  const [month, setMonth] = useState(currentMonth());
  // Both calls start at once; the profile gives the currency to show amounts in
  const profile = useApi('/api/v1/users/me');
  const insights = useApi(`/api/v1/transactions/insights/monthly?month=${month}`);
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
            {(data) => <MonthSummary data={data} month={month} currency={me.preferredCurrency} />}
          </ApiData>
        )}
      </ApiData>
    </section>
  );
}

// The month's totals, then what went to each category, largest first (the API's order)
function MonthSummary({ data, month, currency }) {
  const money = (amount) => formatMoney(amount, currency);
  return (
    <>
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
