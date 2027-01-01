import { startLogin } from '../gateway';
import StatusBanner from './StatusBanner.jsx';

// Draws one API call's state: a spinner while it loads, a readable error with
// Retry (or Sign in, once the session has ended), and otherwise children(data).
export default function ApiData({ api, children }) {
  if (api.loading) {
    return (
      <div className="loading" role="status">
        <span className="spinner" aria-hidden="true" />
        <span>Loading...</span>
      </div>
    );
  }

  if (api.error) {
    const expired = api.error.status === 401;
    return (
      <>
        <StatusBanner tone="error" title={expired ? 'Your session has ended' : 'Could not load this'}>
          {expired ? 'Sign in again to continue.' : api.error.message}
          {api.error.reference ? (
            <>
              {' '}
              (reference <code>{api.error.reference}</code>)
            </>
          ) : null}
        </StatusBanner>
        <button type="button" className="button" onClick={expired ? startLogin : api.reload}>
          {expired ? 'Sign in again' : 'Retry'}
        </button>
      </>
    );
  }

  return children(api.data);
}
