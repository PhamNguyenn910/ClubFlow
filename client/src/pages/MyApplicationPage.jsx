import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { getMyApplication } from '../api/applications.js';
import { getCampaign } from '../api/campaign.js';
import { isAborted } from '../api/client.js';
import { Alert } from '../components/Alert.jsx';
import { Badge } from '../components/Badge.jsx';
import { CvViewer } from '../components/CvViewer.jsx';
import { EmptyState, ErrorState, Loading } from '../components/DataStates.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { applicantStatus, stagesOf, windowsById } from '../utils/applicationStatus.js';
import { formatInstant } from '../utils/dates.js';

/**
 * One of the applicant's applications, and the published campaign for the times of the windows
 * the applicant chose. Without the campaign the window ids are shown as they are: no time is
 * made up for them.
 */
async function loadApplication(id, signal) {
  const [application, campaign] = await Promise.all([
    getMyApplication(id, { signal }),
    getCampaign({ signal }).then(
      (published) => ({ campaign: published, campaignProblem: null }),
      (error) => {
        if (isAborted(error)) throw error;
        return { campaign: null, campaignProblem: error.status === 404 ? 'none' : 'failed' };
      },
    ),
  ]);
  return { application, ...campaign };
}

const NOTICES = {
  submitted: {
    tone: 'success',
    title: 'Application submitted',
    text: (a) => `Your application ${a.id} for ${a.positionTitle} was received.`,
  },
  duplicate: {
    tone: 'info',
    title: 'You have already applied for this position',
    text: (a) =>
      `Nothing new was sent. This is your existing application ${a.id} for ${a.positionTitle}; there is one application per position.`,
  },
  'already-applied': {
    tone: 'info',
    title: 'You have already applied for this position',
    text: (a) =>
      `This is your existing application ${a.id} for ${a.positionTitle}; there is one application per position.`,
  },
};

/** C6: one application of the signed-in applicant, with its stages and its own CV. */
export function MyApplicationPage() {
  const { applicationId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const source = useApiData((signal) => loadApplication(applicationId, signal), [applicationId]);
  // The notice of the screen that sent the applicant here is shown once, not again after a reload.
  const [notice] = useState(() =>
    location.state && NOTICES[location.state.notice] ? location.state.notice : null,
  );
  useEffect(() => {
    if (location.state)
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
  }, [location.state, location.pathname, location.search, navigate]);

  const application = source.status === 'ready' ? source.data.application : null;
  useDocumentTitle(application ? `Application ${application.id}` : 'My application');

  const back = (
    <p>
      <Link className="link-standalone" to="/applicant/applications">
        All my applications
      </Link>
    </p>
  );
  if (source.status === 'loading') {
    return (
      <>
        <PageHeader eyebrow="Step C6" title="My application" />
        <Loading label={`Loading application ${applicationId}…`} />
      </>
    );
  }
  if (source.status === 'error') {
    const { error } = source;
    const title =
      error.status === 403
        ? 'This application is not available to you'
        : error.status === 404
          ? 'Application not found'
          : 'My application';
    return (
      <>
        <PageHeader eyebrow="Step C6" title={title} />
        {error.status === 403 ? (
          <EmptyState title="This application belongs to another applicant">
            <p>You can open only your own applications.</p>
          </EmptyState>
        ) : error.status === 404 ? (
          <EmptyState title={`There is no application ${applicationId}`}>
            <p>Check the address, or open the application from your list.</p>
          </EmptyState>
        ) : (
          <ErrorState
            title="The application could not be loaded"
            error={error}
            onRetry={source.reload}
          />
        )}
        {back}
      </>
    );
  }

  const { campaign, campaignProblem } = source.data;
  const status = applicantStatus(application);
  const windows = windowsById(campaign);
  const message = notice ? NOTICES[notice] : null;
  return (
    <div className="page-stack">
      <PageHeader eyebrow={`Application ${application.id}`} title={application.positionTitle}>
        <div className="badge-row">
          <Badge tone="primary">{application.department}</Badge>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
      </PageHeader>
      {message ? (
        <Alert tone={message.tone} title={message.title}>
          <p>{message.text(application)}</p>
        </Alert>
      ) : null}

      <section className="card" aria-labelledby="progress-title">
        <h2 id="progress-title">Progress</h2>
        <ol className="stage-list">
          {stagesOf(application).map((stage) => (
            <li key={stage.key} className="stage">
              <h3>
                {stage.name}: {stage.label}
              </h3>
              <p>{stage.text}</p>
              {stage.key === 'screening' &&
              application.screening.status === 'rejected' &&
              application.screening.message ? (
                <div className="club-message">
                  <p className="club-message-title">Message from the club</p>
                  <p className="prose">{application.screening.message}</p>
                </div>
              ) : null}
            </li>
          ))}
        </ol>
        <p className="muted">All times are Vietnam time (UTC+7).</p>
      </section>

      <section className="card" aria-labelledby="sent-title">
        <h2 id="sent-title">What you sent</h2>
        <dl className="facts">
          <div>
            <dt>Submitted</dt>
            <dd>
              <time dateTime={application.submittedAt}>
                {formatInstant(application.submittedAt)}
              </time>
            </dd>
          </div>
          <div>
            <dt>Full name</dt>
            <dd>{application.fullName}</dd>
          </div>
          <div>
            <dt>Student ID</dt>
            <dd>{application.studentId}</dd>
          </div>
          <div>
            <dt>Faculty</dt>
            <dd>{application.faculty}</dd>
          </div>
          <div>
            <dt>E-mail for this application</dt>
            <dd>{application.email}</dd>
          </div>
          <div>
            <dt>Phone for this application</dt>
            <dd>{application.phone}</dd>
          </div>
        </dl>
      </section>

      <section className="card" aria-labelledby="statement-title">
        <h2 id="statement-title">Motivation statement</h2>
        <p className="prose">{application.motivation}</p>
      </section>

      <section className="card" aria-labelledby="windows-title">
        <h2 id="windows-title">Availability you chose</h2>
        <p className="muted">
          The windows of the interview day in which you said you could come. They are not interview
          appointments.
        </p>
        {application.availabilityWindowIds.length === 0 ? (
          <p>No availability windows were returned for this application.</p>
        ) : (
          <ul className="badge-row">
            {application.availabilityWindowIds.map((id) => (
              <li key={id}>
                <span className="badge">
                  {windows[id] ? `${windows[id].startTime}–${windows[id].endTime}` : `Window ${id}`}
                </span>
              </li>
            ))}
          </ul>
        )}
        {application.availabilityWindowIds.some((id) => !windows[id]) ? (
          <p className="muted">
            {campaignProblem === 'failed'
              ? 'The times of the windows could not be loaded, so their ids are shown.'
              : 'The published campaign does not list the times of some windows, so their ids are shown.'}
          </p>
        ) : null}
      </section>

      <div className="card">
        <CvViewer
          key={application.id}
          applicationId={application.id}
          fileName={application.cvFileName}
          sizeBytes={application.cvSizeBytes}
          headingLevel={2}
        />
      </div>
      {back}
    </div>
  );
}
