import { useState } from 'react';
import { dayLabel, formatMoney, today } from '../format';
import { describeRefusal, post } from '../gateway';
import FormStatus from './FormStatus.jsx';

// What the service would refuse anyway, said before sending: the first problem, or null
function problemWith(entry) {
  if (!entry.categoryId) return 'Choose a category.';
  if (!(entry.amount > 0)) return 'Enter an amount above 0.';
  if (!entry.transactionDate || entry.transactionDate > today()) return 'Choose a date, today or earlier.';
  return null;
}

// Adds one transaction in the user's currency; onSaved gets what the service saved
export default function AddTransactionForm({ categories, currency, onSaved }) {
  const [status, setStatus] = useState({ kind: 'idle' });

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const entry = {
      categoryId: fields.get('categoryId'),
      amount: Number(fields.get('amount')),
      type: fields.get('type'),
      description: fields.get('description').trim(),
      transactionDate: fields.get('transactionDate'),
      currency,
    };
    const problem = problemWith(entry);
    if (problem) {
      setStatus({ kind: 'error', message: problem });
      return;
    }
    setStatus({ kind: 'saving' });
    try {
      const saved = await post('/api/v1/transactions', entry);
      form.reset();
      setStatus({
        kind: 'saved',
        message: `Saved ${formatMoney(saved.amount, saved.currency)} on ${dayLabel(saved.transactionDate)}.`,
      });
      onSaved(saved);
    } catch (error) {
      setStatus({ kind: 'error', message: describeRefusal(error), reference: error.reference });
    }
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label>
        Type
        <select name="type" defaultValue="EXPENSE">
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
        </select>
      </label>
      <label>
        Category
        <select name="categoryId" defaultValue="">
          <option value="">Choose...</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Amount ({currency})
        <input name="amount" type="number" inputMode="decimal" min="0.01" step="0.01" />
      </label>
      <label>
        Date
        <input name="transactionDate" type="date" defaultValue={today()} max={today()} />
      </label>
      <label className="wide">
        Description
        <input name="description" maxLength={500} />
      </label>
      <FormStatus status={status} />
      <button type="submit" className="button" disabled={status.kind === 'saving'}>
        {status.kind === 'saving' ? 'Saving...' : 'Add'}
      </button>
    </form>
  );
}
