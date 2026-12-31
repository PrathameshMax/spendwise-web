import ApiData from '../components/ApiData.jsx';
import { useSession } from '../session.jsx';
import useApi from '../useApi';
import usePageTitle from '../usePageTitle';

export default function DashboardPage() {
  usePageTitle('Dashboard');
  const { user } = useSession();
  const profile = useApi('/api/v1/users/me');
  return (
    <section className="card">
      <h2>Dashboard</h2>
      <p>Signed in as {user.name}.</p>
      <ApiData api={profile}>
        {(me) => (
          <dl className="facts">
            <dt>Email</dt>
            <dd>{me.email}</dd>
            <dt>Currency</dt>
            <dd>{me.preferredCurrency}</dd>
          </dl>
        )}
      </ApiData>
    </section>
  );
}
