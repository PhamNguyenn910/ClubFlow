import { Link } from 'react-router-dom';
import { Badge } from '../../components/Badge.jsx';
import { formatInstant } from '../../utils/dates.js';

// How each applicationState of the API is shown. The state itself is never worked out here.
const PERIODS = {
  unpublished: { tone: 'neutral', label: 'Not published' },
  upcoming: { tone: 'warning', label: 'Not open yet' },
  open: { tone: 'success', label: 'Open' },
  closed: { tone: 'neutral', label: 'Closed' },
};

/**
 * Where the campaign stands, from the working copy of the API: published or not, the application
 * period, when it was last saved and published, and whether the saved working copy differs from
 * what is public. `dirty` is the one thing the server does not know: edits in the form that have
 * not been saved yet.
 */
export function CampaignStatus({ copy, dirty }) {
  const published = copy.status === 'published';
  const period = PERIODS[copy.applicationState] || {
    tone: 'neutral',
    label: copy.applicationState,
  };
  return (
    <section className="card" aria-labelledby="status-title">
      <h2 id="status-title">Campaign status</h2>
      <dl className="facts">
        <div>
          <dt>Status</dt>
          <dd>
            {published ? (
              <Badge tone="success">Published</Badge>
            ) : (
              <Badge tone="warning">Draft, not published</Badge>
            )}
          </dd>
        </div>
        <div>
          <dt>Application period</dt>
          <dd>
            <span className="badge-row">
              <Badge tone={period.tone}>{period.label}</Badge>
              {copy.closedEarly ? <Badge tone="warning">Closed early</Badge> : null}
            </span>
          </dd>
        </div>
        <div>
          <dt>
            {copy.applicationState === 'closed'
              ? 'Applications closed at'
              : 'Applications close at'}
          </dt>
          <dd>
            {copy.closesAt ? (
              <time dateTime={copy.closesAt}>{formatInstant(copy.closesAt)}</time>
            ) : (
              'Set when the campaign is published'
            )}
          </dd>
        </div>
        <div>
          <dt>Last saved</dt>
          <dd>
            {copy.savedAt ? (
              <time dateTime={copy.savedAt}>{formatInstant(copy.savedAt)}</time>
            ) : (
              'Not saved yet'
            )}
          </dd>
        </div>
        <div>
          <dt>Last published</dt>
          <dd>
            {copy.publishedAt ? (
              <time dateTime={copy.publishedAt}>{formatInstant(copy.publishedAt)}</time>
            ) : (
              'Not published yet'
            )}
          </dd>
        </div>
        <div>
          <dt>Saved changes not yet published</dt>
          <dd>
            {!published ? (
              'Nothing is published yet'
            ) : copy.hasUnpublishedChanges ? (
              <Badge tone="warning">
                Yes: the saved working copy differs from the public campaign
              </Badge>
            ) : (
              'None'
            )}
          </dd>
        </div>
        <div>
          <dt>Edits on this page</dt>
          <dd>{dirty ? <Badge tone="warning">Not saved yet</Badge> : 'No unsaved edits'}</dd>
        </div>
        <div>
          <dt>Interview schedule</dt>
          <dd>
            {copy.scheduleConfirmedAt ? (
              <>
                Confirmed at{' '}
                <time dateTime={copy.scheduleConfirmedAt}>
                  {formatInstant(copy.scheduleConfirmedAt)}
                </time>
                : the campaign is read-only
              </>
            ) : (
              'Not confirmed'
            )}
          </dd>
        </div>
      </dl>
      <p className="muted">All times are Vietnam time (UTC+7).</p>
      {published ? (
        <ul className="link-row" aria-label="Where the published campaign is used">
          <li>
            <Link className="link-standalone" to="/">
              View the public campaign
            </Link>
          </li>
          <li>
            <Link className="link-standalone" to="/executive/interview-setup">
              Interview setup
            </Link>
          </li>
          <li>
            <Link className="link-standalone" to="/executive/applications">
              Application review
            </Link>
          </li>
        </ul>
      ) : null}
    </section>
  );
}
