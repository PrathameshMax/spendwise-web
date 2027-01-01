import { useState } from 'react';
import { formatMoney, monthLabel } from '../format';
import { describeRefusal, post } from '../gateway';
import FormStatus from './FormStatus.jsx';

// Sets a spending limit on one category for one month. A budget names its category as text,
// so the choices are transaction-service's category names: spent is matched to budgets by name.
export default function AddBudgetForm({ categories, month, currency, onSaved }) {
  const [status, setStatus] = useState({ kind: 'idle' });

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const entry = { category: fields.get('category'), cappedAmount: Number(fields.get('cappedAmount')), periodMonth: month };
    if (!entry.category) {
      setStatus({ kind: 'error', message: 'Choose a category.' });
      return;
    }
    if (!(entry.cappedAmount > 0)) {
      setStatus({ kind: 'error', message: 'Enter a limit above 0.' });
      return;
    }
    setStatus({ kind: 'saving' });
    try {
      const saved = await post('/api/v1/budgets', entry);
      form.reset();
      setStatus({
        kind: 'saved',
        message: `Saved: ${saved.category}, ${formatMoney(saved.cappedAmount, currency)} for ${monthLabel(month)}.`,
      });
      onSaved();
    } catch (error) {
      // 409: budget-service allows one budget per category per month
      const message =
        error.status === 409 ? `${entry.category} already has a budget for ${monthLabel(month)}.` : describeRefusal(error);
      setStatus({ kind: 'error', message, reference: error.reference });
    }
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label>
        Category
        <select name="category" defaultValue="">
          <option value="">Choose...</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Limit ({currency})
        <input name="cappedAmount" type="number" inputMode="decimal" min="0.01" step="0.01" />
      </label>
      <FormStatus status={status} />
      <button type="submit" className="button" disabled={status.kind === 'saving'}>
        {status.kind === 'saving' ? 'Saving...' : 'Add budget'}
      </button>
    </form>
  );
}
