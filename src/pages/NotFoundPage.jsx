import { Link, useLocation } from 'react-router';
import StatusBanner from '../components/StatusBanner.jsx';
import usePageTitle from '../usePageTitle';

export default function NotFoundPage() {
  usePageTitle('Page not found');
  const { pathname } = useLocation();
  return (
    <>
      <StatusBanner tone="warning" title="Page not found">
        There is no page at <code>{pathname}</code>.
      </StatusBanner>
      <Link className="button" to="/">
        Go to home
      </Link>
    </>
  );
}
