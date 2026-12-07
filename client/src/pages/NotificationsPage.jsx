import { Link } from 'react-router-dom';
import { getNotifications } from '../api/notifications.js';
import { EmptyState, ErrorState, Loading } from '../components/DataStates.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useVisit } from '../hooks/useVisit.js';
import { formatInstant } from '../utils/dates.js';

/**
 * C11: the signed-in applicant's in-app notifications, newest first as the API orders them. The
 * server creates one per decided application when the club publishes the final results, none for
 * an application rejected at CV screening (09-notifications.md); there is no unread state, no
 * deletion and no e-mail (PO-13).
 */
export function NotificationsPage() {
  useDocumentTitle('Notifications');
  const visit = useVisit(); // pressing Notifications again reads them again
  const list = useApiData((signal) => getNotifications({ signal }), [visit]);
  const header = (
    <PageHeader eyebrow="Step C11" title="Notifications">
      <p className="lead">
        Messages from the club about your applications. You receive one notification for each
        application with a published final decision; an application rejected at CV screening gets
        none.
      </p>
    </PageHeader>
  );
  if (list.status === 'loading')
    return (
      <>
        {header}
        <Loading label="Loading your notifications…" />
      </>
    );
  if (list.status === 'error')
    return (
      <>
        {header}
        <ErrorState
          title="Your notifications could not be loaded"
          error={list.error}
          onRetry={list.reload}
        />
      </>
    );

  const { items } = list.data;
  if (items.length === 0) {
    return (
      <>
        {header}
        <EmptyState title="No notifications">
          <p>
            None was returned. When the club publishes the final results, a notification arrives
            here for each of your applications with a final decision. An application rejected at CV
            screening gets none; My applications shows its status.
          </p>
          <Link className="btn btn-secondary" to="/applicant/applications">
            See my applications
          </Link>
        </EmptyState>
      </>
    );
  }
  return (
    <>
      {header}
      <p className="muted">
        {items.length === 1 ? '1 notification' : `${items.length} notifications`}, newest first.
      </p>
      <ol className="my-list">
        {items.map((n) => (
          <li
            className="card notification"
            key={n.id}
            aria-labelledby={`notification-${n.id}-title`}
          >
            <h2 id={`notification-${n.id}-title`} className="my-application-title">
              {n.title}
            </h2>
            <p className="muted">
              <time dateTime={n.createdAt}>{formatInstant(n.createdAt)}</time> · Application{' '}
              {n.applicationId}
            </p>
            <p className="prose">{n.message}</p>
            <p>
              <Link
                className="link-standalone"
                to={`/applicant/applications/${encodeURIComponent(n.applicationId)}`}
              >
                Open application {n.applicationId}
              </Link>
            </p>
          </li>
        ))}
      </ol>
    </>
  );
}
