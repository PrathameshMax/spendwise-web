import { useState } from 'react';
import ApiData from '../components/ApiData.jsx';
import MonthPicker from '../components/MonthPicker.jsx';
import { currentMonth, dayLabel, formatMoney, monthLabel, monthRange } from '../format';
import useApi from '../useApi';
import usePageTitle from '../usePageTitle';

const PAGE_SIZE = 50;

export default function TransactionsPage() {
  usePageTitle('Transactions');
  const [month, setMonth] = useState(currentMonth());
  const { from, to } = monthRange(month);
  const page = useApi(`/api/v1/transactions?fromDate=${from}&toDate=${to}&sort=transactionDate,desc&size=${PAGE_SIZE}`);
  return (
    <section className="card">
      <div className="card-head">
        <h2>Transactions</h2>
        <MonthPicker month={month} onChange={setMonth} />
      </div>
      <ApiData api={page}>
        {(data) => <TransactionTable data={data} month={month} />}
      </ApiData>
    </section>
  );
}

// One row per transaction, newest first; income shows with a plus, expenses with a minus
function TransactionTable({ data, month }) {
  if (data.content.length === 0) {
    return <p className="muted">No transactions in {monthLabel(month)}.</p>;
  }
  // Spring's page JSON: totalElements at the top, or under "page" when serialized as a DTO
  const total = data.page?.totalElements ?? data.totalElements;
  return (
    <>
      <div className="table-wrap">
        <table className="transactions">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th className="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.content.map((t) => (
              <tr key={t.id}>
                <td>{dayLabel(t.transactionDate)}</td>
                <td>{t.description}</td>
                <td>{t.categoryName}</td>
                <td className={t.type === 'INCOME' ? 'num income' : 'num'}>
                  {t.type === 'INCOME' ? '+' : '−'}
                  {formatMoney(t.amount, t.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {total > data.content.length ? (
        <p className="muted">
          Showing {data.content.length} of {total}.
        </p>
      ) : null}
    </>
  );
}
