import StatusBanner from '../components/StatusBanner.jsx';
import { startLogin } from '../gateway';
import usePageTitle from '../usePageTitle';

export default function LoginErrorPage() {
  usePageTitle('Sign-in failed');
  return (
    <>
      <StatusBanner tone="error" title="Sign-in failed">
        The login did not complete: it was cancelled, it expired, or it was refused. No session was created. A login
        page left open too long expires, so try again.
      </StatusBanner>
      <div className="actions">
        <button type="button" className="button" onClick={startLogin}>
          Try again
        </button>
        <a className="button button-secondary" href="/">
          Back to home
        </a>
      </div>
    </>
  );
}
