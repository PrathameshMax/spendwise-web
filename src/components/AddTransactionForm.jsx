import { useState } from 'react';
import { dayLabel, formatMoney, today } from '../format';
import { post } from '../gateway';

// What the service would refuse anyway, said before sending: the first problem, or null
function problemWith(entry) {
  if (!entry.categoryId) return 'Choose a category.';
  if (!(entry.amount > 0)) return 'Enter an amount above 0.';
  if (!entry.transactionDate || entry.transactionDate > today()) return 'Choose a date, today or earlier.';
  return null;
}

// What to say when the API says no
function refusal(error) {
  if (error.status === 401) return 'Your session has ended. Sign in again, then add it.';
  if (error.status === 403) return 'The change was refused (403). Reload the page and try again.';
  return error.message;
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
      setStatus({ kind: 'error', message: refusal(error), reference: error.reference });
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
      {status.kind === 'error' ? (
        <p className="form-message form-error" role="alert">
          Not saved. {status.message}
          {status.reference ? (
            <>
              {' '}
              (reference <code>{status.reference}</code>)
            </>
          ) : null}
        </p>
      ) : null}
      {status.kind === 'saved' ? (
        <p className="form-message" role="status">
          {status.message}
        </p>
      ) : null}
      <button type="submit" className="button" disabled={status.kind === 'saving'}>
        {status.kind === 'saving' ? 'Saving...' : 'Add'}
      </button>
    </form>
  );
}
