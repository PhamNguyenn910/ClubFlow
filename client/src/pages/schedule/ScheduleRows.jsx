import { Link } from 'react-router-dom';
import { Alert } from '../../components/Alert.jsx';
import { Badge } from '../../components/Badge.jsx';
import { EmptyState } from '../../components/DataStates.jsx';
import { formatInstant } from '../../utils/dates.js';
import { CONFLICT_TYPES, rowStatusOf } from '../../utils/schedule.js';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const ACTIONS = {
  conflict: ['Resolve', (id) => `Resolve the conflict of ${id}`],
  unassigned: ['+ Assign Slot', (id) => `+ Assign Slot to ${id}`],
  proposed: ['Edit', (id) => `Edit the interview of ${id}`],
};

/** What the last check or discard did, said once above the list. */
function ChangeMessage({ result }) {
  if (!result) return null;
  if (result.discarded) {
    return (
      <Alert tone="info" title="Unsaved changes discarded">
        <p>The list shows the saved draft again. Nothing was sent to the server.</p>
      </Alert>
    );
  }
  const { applicationId: id, row, removed, unsaved } = result;
  const status = row
    ? { conflict: 'in conflict' }[row.status] || rowStatusOf(row.status).label.toLowerCase()
    : null;
  const overlaps =
    row && row.conflicts && row.conflicts.length
      ? [...new Set(row.conflicts.map((c) => c.withApplicationId))]
      : [];
  return (
    <Alert
      tone={row && row.status === 'proposed' ? 'success' : 'warning'}
      title={
        removed
          ? `${id}: interview taken away, not saved yet`
          : `${id}: change checked, not saved yet`
      }
    >
      <p>
        {status ? `${id} is ${status} in the checked draft` : `${id} was checked`}
        {overlaps.length
          ? `: it overlaps ${overlaps.join(' and ')}, and ${overlaps.length === 1 ? 'that row is' : 'those rows are'} marked as a conflict too`
          : ''}
        .{removed ? ' The application stays shortlisted.' : ''}{' '}
        {plural(unsaved, 'unsaved change', 'unsaved changes')} in all; Save Changes stores them.
      </p>
    </Alert>
  );
}

/**
 * Every row of the schedule the server sent, as it sent it: one per shortlisted application,
 * in order of submission. Two applications of one student are two rows. The status, the reason
 * of an unassigned row and the overlaps of a conflict are the server's.
 */
export function ScheduleRows({
  rows,
  windows,
  pending,
  editable,
  busy,
  stateNone,
  isConfirmed,
  unsaved,
  savedAt,
  complete,
  noneShortlisted,
  received,
  onOpen,
  changeResult,
}) {
  return (
    <section className="card schedule-results" aria-labelledby="rows-title">
      <h2 id="rows-title" tabIndex={-1}>
        Interviews
      </h2>
      <p className="muted">
        One row for every shortlisted application, in order of submission. A student with two
        applications has two rows.
      </p>
      {unsaved > 0 ? (
        <Alert tone="warning" title="Checked draft, not saved">
          <p>
            The list shows the draft as it would be after saving your{' '}
            {plural(unsaved, 'change', 'changes')}, as the server checked
            {unsaved === 1 ? ' it' : ' them'}. The saved draft
            {savedAt ? ` (saved ${formatInstant(savedAt)})` : ''} has not changed, and applicants
            and interviewers see neither.
          </p>
        </Alert>
      ) : null}
      <div data-message tabIndex={-1} className="message-region" id="changes-message">
        <ChangeMessage result={changeResult} />
      </div>
      {stateNone && rows.length ? (
        <p className="muted">
          Generate a draft first: interviews can be edited by hand once a draft exists.
        </p>
      ) : null}

      {rows.length === 0 && !complete ? (
        <EmptyState title="No rows were returned">
          <p>The answer did not include the rows of the schedule. Load the schedule again.</p>
        </EmptyState>
      ) : null}
      {rows.length === 0 && complete && noneShortlisted ? (
        <EmptyState title="No shortlisted application">
          <p>
            {received === 0
              ? 'No application has been received yet. '
              : received > 0
                ? `${plural(received, 'application has', 'applications have')} been received; none is shortlisted. `
                : ''}
            Interviews are scheduled for shortlisted applications only.
          </p>
          <Link className="btn btn-secondary" to="/executive/applications">
            Go to Application Review
          </Link>
        </EmptyState>
      ) : null}

      {rows.length > 0 ? (
        <ol className="schedule-list" aria-labelledby="rows-title">
          {rows.map((row) => {
            const id = row.applicationId;
            const status = rowStatusOf(row.status);
            const conflicts = Array.isArray(row.conflicts) ? row.conflicts : [];
            const windowIds = Array.isArray(row.availabilityWindowIds)
              ? row.availabilityWindowIds
              : [];
            const action = ACTIONS[row.status];
            return (
              <li
                key={id}
                id={`row-${id}`}
                className={`schedule-row is-${row.status}`}
                data-status={row.status}
                tabIndex={-1}
              >
                <div className="schedule-row-head">
                  <h3 className="schedule-row-title">
                    <span className="review-row-id">{id}</span> <span>{row.applicantName}</span>
                  </h3>
                  <div className="badge-row">
                    <Badge tone={status.tone}>{status.label}</Badge>
                    {pending.has(id) ? <Badge tone="warning">Changed, not saved</Badge> : null}
                  </div>
                </div>
                <dl className="schedule-row-facts">
                  <div>
                    <dt>Student ID</dt>
                    <dd>{row.studentId}</dd>
                  </div>
                  <div>
                    <dt>Position</dt>
                    <dd>{row.positionTitle}</dd>
                  </div>
                  <div>
                    <dt>Availability chosen</dt>
                    <dd>
                      {windowIds.length
                        ? windowIds
                            .map((w) =>
                              windows[w] ? `${windows[w].startTime}–${windows[w].endTime}` : w,
                            )
                            .join(', ')
                        : 'None returned'}
                    </dd>
                  </div>
                  <div>
                    <dt>Interview</dt>
                    <dd>{row.startTime ? `${row.startTime}–${row.endTime}` : 'Not assigned'}</dd>
                  </div>
                  <div>
                    <dt>Interviewer</dt>
                    <dd>{row.interviewerName || 'Not assigned'}</dd>
                  </div>
                  <div>
                    <dt>Room</dt>
                    <dd>{row.roomName || 'Not assigned'}</dd>
                  </div>
                </dl>
                {row.status === 'unassigned' && row.reason ? (
                  <p className="row-note row-note-reason" data-reason={row.reasonCode || ''}>
                    <strong>Why it has no interview:</strong> {row.reason}
                  </p>
                ) : null}
                {conflicts.length ? (
                  <div className="row-note row-note-conflict">
                    <p>
                      <strong>
                        Overlaps{' '}
                        {[...new Set(conflicts.map((c) => c.withApplicationId))].join(' and ')}
                      </strong>
                    </p>
                    <ul className="detail-list">
                      {conflicts.map((c, i) => (
                        <li
                          key={`${c.type}-${c.withApplicationId}-${i}`}
                          data-conflict={c.type}
                          data-with={c.withApplicationId}
                        >
                          {CONFLICT_TYPES[c.type] || c.type} as{' '}
                          <a href={`#row-${c.withApplicationId}`}>{c.withApplicationId}</a>:{' '}
                          {c.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {editable && !isConfirmed && action ? (
                  <div className="button-row">
                    <button
                      type="button"
                      id={`row-action-${id}`}
                      className={
                        row.status === 'proposed' ? 'btn btn-small' : 'btn btn-small btn-secondary'
                      }
                      onClick={() => onOpen(id)}
                      disabled={busy}
                      aria-label={action[1](id)}
                    >
                      {action[0]}
                    </button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      ) : null}
    </section>
  );
}
