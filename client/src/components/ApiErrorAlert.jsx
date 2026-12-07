import { Alert } from './Alert.jsx';

/**
 * What the API answered when it refused a request: its message and, when it sent them, the
 * separate problems of error.details (for example each position that cannot be removed).
 * `more` is a list of further messages to show, such as field messages that have no input on
 * the form. Messages of fields that are on the form are shown next to their inputs, not here.
 */
export function ApiErrorAlert({ title, error, more = [], children }) {
  if (!error) return null;
  const details = Array.isArray(error.details) ? error.details : [];
  const lines = [...details.map((detail) => detail.message), ...more].filter(Boolean);
  return (
    <Alert tone="danger" title={title}>
      <p>{error.message || 'Something went wrong.'}</p>
      {lines.length ? (
        <ul className="detail-list">
          {lines.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      ) : null}
      {children}
    </Alert>
  );
}
