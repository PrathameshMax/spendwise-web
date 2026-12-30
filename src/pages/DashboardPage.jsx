import { useSession } from '../session.jsx';
import usePageTitle from '../usePageTitle';

export default function DashboardPage() {
  usePageTitle('Dashboard');
  const { user } = useSession();
  return (
    <section className="card">
      <h2>Dashboard</h2>
      <p>Signed in as {user.name}.</p>
      <p className="muted">Spending against your budgets arrives on Day 2.</p>
    </section>
  );
}
