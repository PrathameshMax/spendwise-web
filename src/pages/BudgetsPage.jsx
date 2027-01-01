import { useState } from 'react';
import AddBudgetForm from '../components/AddBudgetForm.jsx';
import ApiData from '../components/ApiData.jsx';
import BudgetBars from '../components/BudgetBars.jsx';
import MonthPicker from '../components/MonthPicker.jsx';
import { budgetProgress } from '../budgets';
import { currentMonth, monthLabel } from '../format';
import useApi from '../useApi';
import usePageTitle from '../usePageTitle';

export default function BudgetsPage() {
  usePageTitle('Budgets');
  const [month, setMonth] = useState(currentMonth());
  // All four calls start at once; spent comes from the month's insights, as on the dashboard
  const profile = useApi('/api/v1/users/me');
  const categories = useApi('/api/v1/categories');
  const budgets = useApi(`/api/v1/budgets/summary?periodMonth=${month}`);
  const insights = useApi(`/api/v1/transactions/insights/monthly?month=${month}`);
  return (
    <section className="card">
      <div className="card-head">
        <h2>Budgets</h2>
        <MonthPicker month={month} onChange={setMonth} />
      </div>
      <ApiData api={profile}>
        {(me) => (
          <>
            <ApiData api={budgets}>
              {(limits) => (
                <ApiData api={insights}>
                  {(data) => (
                    <BudgetBars
                      progress={budgetProgress(limits, data.categories)}
                      month={month}
                      currency={me.preferredCurrency}
                    />
                  )}
                </ApiData>
              )}
            </ApiData>
            <h3>Add a budget for {monthLabel(month)}</h3>
            <ApiData api={categories}>
              {(list) => (
                <AddBudgetForm
                  key={month}
                  categories={list}
                  month={month}
                  currency={me.preferredCurrency}
                  onSaved={budgets.reload}
                />
              )}
            </ApiData>
          </>
        )}
      </ApiData>
    </section>
  );
}
