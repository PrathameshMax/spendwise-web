import HttpResult from '../components/HttpResult.jsx';
import StatusBanner from '../components/StatusBanner.jsx';
import usePageTitle from '../usePageTitle';

export default function GatewayErrorPage({ unreachableUrl, result, clientMessage, onRetry }) {
  usePageTitle('Service problem');

  if (unreachableUrl) {
    return (
      <>
        <StatusBanner tone="error" title="Cannot reach the API gateway">
          No response from <code>{unreachableUrl}</code>. It is stopped, still starting, or blocked. Try again in a
          minute.
        </StatusBanner>
        <button type="button" className="button" onClick={onRetry}>
          Retry
        </button>
      </>
    );
  }

  if (result) {
    return (
      <>
        <StatusBanner tone="error" title={`The gateway answered ${result.status}`}>
          The gateway is up, but it could not check your session. Use the correlation ID below to find this
          request in the logs.
        </StatusBanner>
        <section className="card">
          <h2>Response</h2>
          <HttpResult result={result} />
          <button type="button" className="button" onClick={onRetry}>
            Retry
          </button>
        </section>
      </>
    );
  }

  return (
    <>
      <StatusBanner tone="error" title="Something went wrong in the page">
        {clientMessage}
      </StatusBanner>
      <button type="button" className="button" onClick={onRetry}>
        Retry
      </button>
    </>
  );
}
