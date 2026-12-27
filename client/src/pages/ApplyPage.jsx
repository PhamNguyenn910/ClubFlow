import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { getMyApplications } from '../api/applications.js';
import { getCampaign } from '../api/campaign.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Alert } from '../components/Alert.jsx';
import { Badge } from '../components/Badge.jsx';
import { EmptyState, ErrorState, Loading } from '../components/DataStates.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { MIN_WINDOWS } from '../utils/applicationForm.js';
import { formatDate, formatInstant } from '../utils/dates.js';
import { ApplicationForm } from './apply/ApplicationForm.jsx';

// How each applicationState of the API is shown. The state itself is never worked out here.
const STATES = {
  upcoming: { tone: 'warning', label: 'Applications not open yet' },
  open: { tone: 'success', label: 'Applications open' },
  closed: { tone: 'neutral', label: 'Applications closed' },
};

/**
 * The published campaign (null while none is published: 404 NOT_FOUND is a state, not a
 * failure) and the applicant's own applications, to find one for this position.
 */
async function loadApply(signal) {
  const [campaign, mine] = await Promise.all([
    getCampaign({ signal }).catch((error) => {
      if (error.status === 404 && error.code === 'NOT_FOUND') return null;
      throw error;
    }),
    getMyApplications({ signal }),
  ]);
  return { campaign, applications: mine.items };
}

/** C5: the application form for one position of the published campaign. */
export function ApplyPage() {
  const { positionId } = useParams();
  const { user } = useAuth();
  const source = useApiData(loadApply, []);
  // The form belongs to one account. When GET /api/auth/me says the session is another person's
  // (a restored session held someone else's details), the form is started again for that
  // account: nothing typed or chosen under the previous identity is kept or sent.
  const [formAccount, setFormAccount] = useState(user.id);
  const [restartedFor, setRestartedFor] = useState(null);
  if (user.id !== formAccount) {
    setFormAccount(user.id);
    setRestartedFor(user.id);
  }
  // The API refused an application with CAMPAIGN_CLOSED: the campaign closed while the form was
  // open. The form stays, with everything in it, and the page no longer says that it is open.
  const [closedMeanwhile, setClosedMeanwhile] = useState(false);
  const ready = source.status === 'ready' ? source.data : null;
  const position =
    ready && ready.campaign ? ready.campaign.positions.find((p) => p.id === positionId) : null;
  useDocumentTitle(position ? `Apply: ${position.title}` : 'Apply for a position');

  const header = <PageHeader eyebrow="Step C5" title="Apply for a position" />;
  if (source.status === 'loading')
    return (
      <>
        {header}
        <Loading label="Loading the position and your applications…" />
      </>
    );
  if (source.status === 'error') {
    return (
      <>
        {header}
        <ErrorState
          title="The application form could not be loaded"
          error={source.error}
          onRetry={source.reload}
        />
      </>
    );
  }

  const { campaign, applications } = source.data;
  if (!campaign) {
    return (
      <>
        {header}
        <EmptyState title="No campaign is published">
          <p>Applications can be sent once the club publishes its recruitment campaign.</p>
          <Link className="btn btn-secondary" to="/">
            See the campaign page
          </Link>
        </EmptyState>
      </>
    );
  }
  // One application per position: an existing one is opened instead of a second form.
  const existing = applications.find((application) => application.positionId === positionId);
  if (existing)
    return (
      <Navigate
        to={`/applicant/applications/${encodeURIComponent(existing.id)}`}
        replace
        state={{ notice: 'already-applied' }}
      />
    );
  if (campaign.positions.length === 0) {
    // An answer with no position: there is nothing to apply for, and nothing is sent.
    return (
      <>
        {header}
        <EmptyState title="No positions to apply for">
          <p>
            The campaign lists no positions at the moment, so there is no form to fill in. Nothing
            was sent.
          </p>
          <div className="button-row">
            <Link className="btn btn-secondary" to="/">
              See the campaign page
            </Link>
            <button type="button" className="btn btn-secondary" onClick={source.reload}>
              Load again
            </button>
          </div>
        </EmptyState>
      </>
    );
  }
  if (!position) {
    return (
      <>
        {header}
        <EmptyState title="This position is not in the published campaign">
          <p>
            There is no position <code>{positionId}</code> in {campaign.name}. Choose a position on
            the campaign page.
          </p>
          <Link className="btn btn-secondary" to="/">
            See the positions
          </Link>
        </EmptyState>
      </>
    );
  }

  const shownState = closedMeanwhile ? 'closed' : campaign.applicationState;
  const state = STATES[shownState] || { tone: 'neutral', label: shownState };
  const closed = campaign.applicationState === 'closed';
  const windowsMissing = campaign.availabilityWindows.length < MIN_WINDOWS;
  return (
    <div className="page-stack">
      <PageHeader eyebrow={campaign.name} title={`Apply for ${position.title}`}>
        <div className="badge-row">
          <Badge tone="primary">{position.department}</Badge>
          <Badge tone={state.tone}>{state.label}</Badge>
          {campaign.closedEarly ? (
            <Badge tone="warning">Closed before the planned date</Badge>
          ) : null}
        </div>
      </PageHeader>

      <section className="card" aria-labelledby="position-title">
        <h2 id="position-title">The position</h2>
        <dl className="facts">
          <div>
            <dt>Position</dt>
            <dd>{position.title}</dd>
          </div>
          <div>
            <dt>Department</dt>
            <dd>{position.department}</dd>
          </div>
          <div>
            <dt>Places</dt>
            <dd>{position.quota}</dd>
          </div>
          {closedMeanwhile ? null : (
            <div>
              <dt>
                {closed
                  ? campaign.closedEarly
                    ? 'Applications closed early'
                    : 'Applications closed'
                  : 'Applications close'}
              </dt>
              <dd>
                <time dateTime={campaign.closesAt}>{formatInstant(campaign.closesAt)}</time>
              </dd>
            </div>
          )}
          <div>
            <dt>Interviews</dt>
            <dd>
              <time dateTime={campaign.interviewDate}>{formatDate(campaign.interviewDate)}</time>
            </dd>
          </div>
        </dl>
        <p className="prose">{position.description}</p>
        <p className="prose">
          <strong>Requirements:</strong> {position.requirements}
        </p>
        <p className="muted">All times are Vietnam time (UTC+7).</p>
      </section>

      {campaign.applicationState === 'upcoming' ? (
        <Alert tone="info" title="Applications are not open yet">
          <p>
            Applications open on{' '}
            <time dateTime={campaign.opensAt}>{formatInstant(campaign.opensAt)}</time>. The form
            appears here then.
          </p>
        </Alert>
      ) : null}
      {closed ? (
        <Alert tone="info" title="Applications are closed">
          <p>
            Applications closed {campaign.closedEarly ? 'early, ' : ''}at{' '}
            <time dateTime={campaign.closesAt}>{formatInstant(campaign.closesAt)}</time>. No more
            applications are accepted. Applications already sent can still be followed.
          </p>
          <p>
            <Link className="link-standalone" to="/applicant/applications">
              See your applications
            </Link>
          </p>
        </Alert>
      ) : null}
      {campaign.applicationState === 'open' && windowsMissing ? (
        <Alert tone="warning" title="The availability windows could not be loaded">
          <p>
            The server sent the campaign with fewer than {MIN_WINDOWS} availability windows, which a
            published campaign always has. The form cannot be sent without them. Nothing was sent.
          </p>
          <div className="button-row">
            <button type="button" className="btn btn-secondary" onClick={source.reload}>
              Load again
            </button>
          </div>
        </Alert>
      ) : null}
      {restartedFor === user.id && campaign.applicationState === 'open' ? (
        <Alert
          tone="warning"
          title="The form was started again for the account you are signed in with"
        >
          <p>
            The server says you are signed in as {user.fullName} ({user.studentId}), not as the
            person whose details were shown first. The e-mail address, phone number, motivation,
            availability windows and CV entered before were cleared and nothing was sent. Fill in
            the form again for this account.
          </p>
        </Alert>
      ) : null}
      {campaign.applicationState === 'open' && !windowsMissing ? (
        <ApplicationForm
          key={`${positionId}:${user.id}`}
          campaign={campaign}
          position={position}
          user={user}
          onClosed={() => setClosedMeanwhile(true)}
        />
      ) : null}
    </div>
  );
}
