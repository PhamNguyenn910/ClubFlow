import { Link } from 'react-router-dom';
import { getMyInterviews } from '../api/interviews.js';
import { Badge } from '../components/Badge.jsx';
import { EmptyState, ErrorState, Loading } from '../components/DataStates.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useVisit } from '../hooks/useVisit.js';
import { formatDate, formatInstant } from '../utils/dates.js';
import { assessmentCaseOf, outcomeOf } from '../utils/interviews.js';

const ASSESSMENT_LABELS = {
  assessed: { label: 'Assessment submitted', tone: 'success' },
  missing: { label: 'No assessment yet', tone: 'warning' },
  absent: { label: 'No assessment: applicant absent', tone: 'neutral' },
  pending: { label: 'No assessment yet', tone: 'warning' },
};

/** C10: the interviews of the confirmed schedule assigned to the signed-in Interviewer, as the API orders them. */
export function MyInterviewsPage() {
  useDocumentTitle('My interviews');
  const visit = useVisit(); // pressing My interviews again reads the list again
  const list = useApiData((signal) => getMyInterviews({ signal }), [visit]);
  const header = (
    <PageHeader eyebrow="Step C10" title="My interviews">
      <p className="lead">
        The interviews assigned to you in the confirmed schedule, earliest first. Open one to read
        the statement and the CV, and to record your assessment.
      </p>
    </PageHeader>
  );
  if (list.status === 'loading')
    return (
      <>
        {header}
        <Loading label="Loading your interviews…" />
      </>
    );
  if (list.status === 'error')
    return (
      <>
        {header}
        <ErrorState
          title="Your interviews could not be loaded"
          error={list.error}
          onRetry={list.reload}
        />
      </>
    );

  const { scheduleConfirmedAt, items } = list.data;
  if (!scheduleConfirmedAt) {
    return (
      <>
        {header}
        <EmptyState title="The interview schedule is not confirmed yet">
          <p>
            Interviews appear here once the Executive confirms the schedule. A draft schedule is not
            shown to interviewers.
          </p>
        </EmptyState>
      </>
    );
  }
  if (items.length === 0) {
    return (
      <>
        {header}
        <EmptyState title="No interview is assigned to you">
          <p>
            The schedule was confirmed on {formatInstant(scheduleConfirmedAt)}; it has no interview
            with you as the interviewer.
          </p>
        </EmptyState>
      </>
    );
  }
  return (
    <>
      {header}
      <p className="muted">
        {items.length === 1 ? '1 interview' : `${items.length} interviews`}. Schedule confirmed on{' '}
        {formatInstant(scheduleConfirmedAt)}. All times are Vietnam time (UTC+7).
      </p>
      <ol className="my-list">
        {items.map((item) => {
          const outcome = outcomeOf(item.outcome);
          const assessment = ASSESSMENT_LABELS[assessmentCaseOf(item)];
          const titleId = `interview-${item.applicationId}-title`;
          return (
            <li className="card my-application" key={item.applicationId} aria-labelledby={titleId}>
              <div className="position-head">
                <h2 id={titleId} className="my-application-title">
                  <Link to={`/interviewer/interviews/${encodeURIComponent(item.applicationId)}`}>
                    {item.applicationId} · {item.applicantName}
                  </Link>
                </h2>
                <div className="badge-row">
                  <Badge tone={outcome.tone}>{outcome.label}</Badge>
                  <Badge tone={assessment.tone}>{assessment.label}</Badge>
                  {item.finished ? null : <Badge tone="warning">Not ended yet</Badge>}
                </div>
              </div>
              <dl className="facts">
                <div>
                  <dt>Student ID</dt>
                  <dd>{item.studentId}</dd>
                </div>
                <div>
                  <dt>Position</dt>
                  <dd>{item.positionTitle}</dd>
                </div>
                <div>
                  <dt>Date</dt>
                  <dd>
                    <time dateTime={item.date}>{formatDate(item.date)}</time>
                  </dd>
                </div>
                <div>
                  <dt>Time</dt>
                  <dd>
                    {item.startTime}–{item.endTime}
                  </dd>
                </div>
                <div>
                  <dt>Room</dt>
                  <dd>{item.roomName}</dd>
                </div>
              </dl>
            </li>
          );
        })}
      </ol>
    </>
  );
}
