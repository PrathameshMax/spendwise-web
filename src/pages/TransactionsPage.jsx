import usePageTitle from '../usePageTitle';

export default function TransactionsPage() {
  usePageTitle('Transactions');
  return (
    <section className="card">
      <h2>Transactions</h2>
      <p className="muted">The list and the add form arrive on Day 3.</p>
    </section>
  );
}
