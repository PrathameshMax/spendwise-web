import { Navigate, useSearchParams } from 'react-router';
import { startLogin } from '../gateway';
import { useSession } from '../session.jsx';
import usePageTitle from '../usePageTitle';
import LoginErrorPage from './LoginErrorPage.jsx';

// The landing page. The gateway sends the browser here after login and logout,
// and to /?login_error when login fails; a signed-in user goes on to the dashboard.
export default function HomePage() {
  usePageTitle('Welcome');
  const session = useSession();
  const [params] = useSearchParams();

  if (params.has('login_error')) {
    return <LoginErrorPage />;
  }
  if (session.kind === 'signed-in') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <>
      <section className="hero">
        <h1>Know where your money goes</h1>
        <p className="lead">
          SpendWise records what you spend, keeps each category inside its budget, and shows your month at a glance.
        </p>
        <button type="button" className="button" onClick={startLogin}>
          Sign in
        </button>
      </section>

      <section className="features">
        <div className="card">
          <h2>Every transaction</h2>
          <p className="muted">Add what you spend, by category, in your own currency.</p>
        </div>
        <div className="card">
          <h2>Budgets that warn you</h2>
          <p className="muted">Set a monthly limit per category and see when you go over.</p>
        </div>
        <div className="card">
          <h2>Your month at a glance</h2>
          <p className="muted">Spent against budget, category by category, on one page.</p>
        </div>
      </section>
    </>
  );
}
