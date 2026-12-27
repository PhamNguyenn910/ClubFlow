// The three states a data screen has besides its content: loading, error with Retry, empty.
// Used with useApiData:
//
//   if (campaign.status === 'loading') return <Loading label="Loading the campaign…" />;
//   if (campaign.status === 'error') return <ErrorState error={campaign.error} onRetry={campaign.reload} />;
import { useRef } from 'react';

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="state" role="status">
      <span className="spinner" aria-hidden="true" />
      <p className="state-text">{label}</p>
    </div>
  );
}

/** Shows what went wrong and a Retry button that sends the request again, without a page reload. */
export function ErrorState({ title = 'This could not be loaded', error, onRetry }) {
  // One press retries this failure once. The button goes away as soon as the retry has started,
  // but a second press can arrive before that (a double click): it is not passed on, so no
  // request is sent twice. The next failure is a new error, and can be retried again.
  const retried = useRef(null);
  const retry = () => {
    if (error && retried.current === error) return;
    retried.current = error || null;
    onRetry();
  };
  return (
    <div className="state state-error" role="alert">
      <p className="state-title">{title}</p>
      <p className="state-text">
        {error && error.message ? error.message : 'Something went wrong.'}
      </p>
      {onRetry ? (
        <button type="button" className="btn btn-secondary" onClick={retry}>
          Retry
        </button>
      ) : null}
    </div>
  );
}

/** An empty list is a normal answer: say so, and offer what can be done next (children). */
export function EmptyState({ title, children }) {
  return (
    <div className="state state-empty">
      <p className="state-title">{title}</p>
      {children ? <div className="state-text">{children}</div> : null}
    </div>
  );
}
