import { useSearchParams } from 'react-router';
import { useSession } from '../session.jsx';
import LoginErrorPage from './LoginErrorPage.jsx';
import SignedInPage from './SignedInPage.jsx';
import SignedOutPage from './SignedOutPage.jsx';

// The gateway sends the browser to / after login and logout, and to /?login_error when login fails.
export default function HomePage() {
  const session = useSession();
  const [params] = useSearchParams();

  if (params.has('login_error')) {
    return <LoginErrorPage />;
  }
  return session.kind === 'signed-in' ? (
    <SignedInPage user={session.user} check={session.check} />
  ) : (
    <SignedOutPage check={session.check} />
  );
}
