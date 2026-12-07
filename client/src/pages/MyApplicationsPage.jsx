import { Link } from 'react-router-dom';
import { getMyApplications } from '../api/applications.js';
import { Badge } from '../components/Badge.jsx';
import { EmptyState, ErrorState, Loading } from '../components/DataStates.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useVisit } from '../hooks/useVisit.js';
import { applicantStatus, stagesOf } from '../utils/applicationStatus.js';
import { formatInstant } from '../utils/dates.js';

/** C6: the applicant's own applications, one card per application, oldest first. */
export function MyApplicationsPage() {
  const visit = useVisit(); // pressing My applications again reads the list again
  const list = useApiData((signal) => getMyApplications({ signal }), [visit]);
  useDocumentTitle('My applications');

  const header = (
    <PageHeader eyebrow="Step C6" title="My applications">
      <p className="lead">
        Each application is a separate record: it has its own CV, statement, decision, interview and
        result.
      </p>
    </PageHeader>
  );
  if (list.status === 'loading')
    return (
      <>
        {header}
        <Loading label="Loading your applications…" />
      </>
    );
  if (list.status === 'error')
    return (
      <>
        {header}
        <ErrorState
          title="Your applications could not be loaded"
          error={list.error}
          onRetry={list.reload}
        />
      </>
    );

  const items = list.data.items;
  if (items.length === 0) {
    return (
      <>
        {header}
        <EmptyState title="You have not applied yet">
          <p>Choose a position of the published campaign and send an application for it.</p>
          <Link className="btn btn-primary" to="/">
            See the campaign and its positions
          </Link>
        </EmptyState>
      </>
    );
  }
  return (
    <>
      {header}
      <p className="muted">
        {items.length === 1 ? '1 application' : `${items.length} applications`}, oldest first.
      </p>
      <ol className="my-list">
        {items.map((application) => {
          const status = applicantStatus(application);
          const titleId = `application-${application.id}-title`;
          return (
            <li className="card my-application" key={application.id} aria-labelledby={titleId}>
              <div className="position-head">
                <h2 id={titleId} className="my-application-title">
                  <Link to={`/applicant/applications/${encodeURIComponent(application.id)}`}>
                    {application.positionTitle}
                  </Link>
                </h2>
                <Badge tone={status.tone}>{status.label}</Badge>
              </div>
              <dl className="facts">
                <div>
                  <dt>Application</dt>
                  <dd>{application.id}</dd>
                </div>
                <div>
                  <dt>Department</dt>
                  <dd>{application.department}</dd>
                </div>
                <div>
                  <dt>Submitted</dt>
                  <dd>
                    <time dateTime={application.submittedAt}>
                      {formatInstant(application.submittedAt)}
                    </time>
                  </dd>
                </div>
                {stagesOf(application).map((stage) => (
                  <div key={stage.key}>
                    <dt>{stage.name}</dt>
                    <dd>{stage.short}</dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ol>
    </>
  );
}
