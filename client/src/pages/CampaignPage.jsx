import { Link } from 'react-router-dom';
import { getCampaign } from '../api/campaign.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Badge } from '../components/Badge.jsx';
import { CampaignDetails } from '../components/CampaignDetails.jsx';
import { EmptyState, ErrorState, Loading } from '../components/DataStates.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useVisit } from '../hooks/useVisit.js';
import { formatDate, formatInstant } from '../utils/dates.js';

// How each applicationState of the API is shown. The state itself is never worked out here.
const STATES = {
  upcoming: { tone: 'warning', label: 'Applications not open yet' },
  open: { tone: 'success', label: 'Applications open' },
  closed: { tone: 'neutral', label: 'Applications closed' },
};

/** What a visitor can do about one position, given the state of the campaign and who is signed in. */
function ApplyAction({ campaign, position, user, titleId }) {
  if (campaign.applicationState === 'upcoming') {
    return (
      <p className="muted">
        Applications open on{' '}
        <time dateTime={campaign.opensAt}>{formatInstant(campaign.opensAt)}</time>.
      </p>
    );
  }
  if (campaign.applicationState !== 'open')
    return <p className="muted">Applications are closed.</p>;
  const form = `/applicant/apply/${encodeURIComponent(position.id)}`;
  if (!user) {
    return (
      <p className="apply">
        <Link
          className="btn btn-primary"
          to={`/login?returnTo=${encodeURIComponent(form)}`}
          aria-describedby={titleId}
        >
          Apply
        </Link>
        <span className="muted">You will be asked to sign in first.</span>
      </p>
    );
  }
  if (user.role === 'applicant') {
    return (
      <p className="apply">
        <Link className="btn btn-primary" to={form} aria-describedby={titleId}>
          Apply
        </Link>
      </p>
    );
  }
  return <p className="muted">Applications are sent from an applicant account.</p>;
}

/** C1: the published campaign, for everyone. */
export function CampaignPage() {
  const { user } = useAuth();
  const visit = useVisit(); // pressing Campaign (or the brand) again reads the campaign again
  const campaign = useApiData((signal) => getCampaign({ signal }), [visit]);
  useDocumentTitle(campaign.status === 'ready' ? campaign.data.name : 'Recruitment campaign');

  if (campaign.status === 'loading') {
    return (
      <>
        <PageHeader title="Recruitment campaign" />
        <Loading label="Loading the campaign…" />
      </>
    );
  }
  if (campaign.status === 'error') {
    // 404 NOT_FOUND is the documented answer while no campaign is published: a state, not a failure.
    const nonePublished = campaign.error.status === 404 && campaign.error.code === 'NOT_FOUND';
    return (
      <>
        <PageHeader title="Recruitment campaign" />
        {nonePublished ? (
          <EmptyState title="No campaign has been published yet">
            <p>
              When the club publishes its recruitment campaign, its positions and dates appear here.
            </p>
            <button type="button" className="btn btn-secondary" onClick={campaign.reload}>
              Check again
            </button>
          </EmptyState>
        ) : (
          <ErrorState
            title="The campaign could not be loaded"
            error={campaign.error}
            onRetry={campaign.reload}
          />
        )}
      </>
    );
  }

  const c = campaign.data;
  const state = STATES[c.applicationState] || { tone: 'neutral', label: c.applicationState };
  const closed = c.applicationState === 'closed';
  return (
    <>
      <PageHeader eyebrow={c.club} title={c.name}>
        <div className="badge-row">
          <Badge tone={state.tone}>{state.label}</Badge>
          {c.closedEarly ? <Badge tone="warning">Closed before the planned date</Badge> : null}
        </div>
        <p className="lead prose">{c.description}</p>
      </PageHeader>

      <CampaignDetails
        dates={[
          {
            label: 'Applications open',
            value: <time dateTime={c.opensAt}>{formatInstant(c.opensAt)}</time>,
          },
          {
            label: closed
              ? c.closedEarly
                ? 'Applications closed early'
                : 'Applications closed'
              : 'Applications close',
            value: <time dateTime={c.closesAt}>{formatInstant(c.closesAt)}</time>,
          },
          {
            label: 'Interviews',
            value: <time dateTime={c.interviewDate}>{formatDate(c.interviewDate)}</time>,
          },
        ]}
        datesNote="All times are Vietnam time (UTC+7)."
        instructions={c.instructions}
        positions={c.positions.map((position) => ({ ...position, key: position.id }))}
        noPositions={
          <EmptyState title="No positions are listed for this campaign">
            <p>There is nothing to apply for at the moment.</p>
          </EmptyState>
        }
        positionAction={(position, titleId) => (
          <ApplyAction campaign={c} position={position} user={user} titleId={titleId} />
        )}
      />
    </>
  );
}
