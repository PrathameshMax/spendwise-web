import usePageTitle from '../usePageTitle';

export default function BudgetsPage() {
  usePageTitle('Budgets');
  return (
    <section className="card">
      <h2>Budgets</h2>
      <p className="muted">A progress bar per category arrives on Day 3.</p>
    </section>
  );
}
