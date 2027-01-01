import { Link, NavLink, Outlet } from 'react-router';
import { ENV_NAME, GATEWAY_URL } from '../config';
import { readCsrfToken, submitLogout } from '../gateway';
import GatewayErrorPage from '../pages/GatewayErrorPage.jsx';
import LoadingPage from '../pages/LoadingPage.jsx';
import { useSession } from '../session.jsx';

// The frame around every page. Until the session check has answered, it shows
// that instead of the page; the menu appears only for a signed-in user.
export default function Layout() {
  const session = useSession();

  let page = <Outlet />;
  if (session.kind === 'loading') {
    page = <LoadingPage />;
  } else if (session.kind === 'unreachable') {
    page = <GatewayErrorPage unreachableUrl={session.url} onRetry={session.retry} />;
  } else if (session.kind === 'gateway-error') {
    page = <GatewayErrorPage result={session.check} onRetry={session.retry} />;
  } else if (session.kind === 'client-error') {
    page = <GatewayErrorPage clientMessage={session.message} onRetry={session.retry} />;
  }

  return (
    <div className="shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>SpendWise</span>
        </Link>
        {session.kind === 'signed-in' ? (
          <nav className="nav">
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/transactions">Transactions</NavLink>
            <NavLink to="/budgets">Budgets</NavLink>
            <button type="button" className="button button-secondary" onClick={() => submitLogout(readCsrfToken())}>
              Sign out
            </button>
          </nav>
        ) : null}
        <span className="env-tag">{ENV_NAME}</span>
      </header>
      <main className="content">{page}</main>
      <footer className="footer">
        API gateway: <code>{GATEWAY_URL}</code>
      </footer>
    </div>
  );
}
