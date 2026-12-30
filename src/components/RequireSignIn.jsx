import { Navigate, Outlet } from 'react-router';
import { useSession } from '../session.jsx';

// Guards the app pages: a signed-in user sees them, anyone else goes to the home page.
export default function RequireSignIn() {
  const { kind } = useSession();
  return kind === 'signed-in' ? <Outlet /> : <Navigate to="/" replace />;
}
