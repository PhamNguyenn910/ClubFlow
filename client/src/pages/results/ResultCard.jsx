import { recordOutcome } from '../../api/interviews.js';
import { Alert } from '../../components/Alert.jsx';
import { ApiErrorAlert } from '../../components/ApiErrorAlert.jsx';
import { AssessmentView } from '../../components/AssessmentView.jsx';
import { Badge } from '../../components/Badge.jsx';
import { OutcomeControls } from '../../components/OutcomeControls.jsx';
import { formatInstant } from '../../utils/dates.js';
import {
  ASSESSMENT_CASES,
  assessmentCaseOf,
  decisionOf,
  outcomeOf,
} from '../../utils/interviews.js';

/**
 * One result item: one shortlisted application of the confirmed schedule, on its own even when
 * the same student has another. Three separate facts are shown apart: the assessment (with its
 * optional recommendation, which is advice), the interview outcome, and the Executive's final
 * decision.
 *
 * @param {object}   props.item
 * @param {boolean}  props.canChange   decisions and outcomes may be recorded now
 * @param {boolean}  props.published   the results this screen shows are published
 * @param {boolean}  props.publishedElsewhere  the server said the results were published meanwhile
 * @param {boolean}  props.disabled    another change is under way or the results are being read again
 * @param {object}   props.busy        { kind, id } of the change under way, or null
 * @param {object}   props.message     what the last change of this card did
 * @param {Function} props.onDecide    (applicationId, 'pass' | 'fail')
 * @param {Function} props.onOutcome   called with the interview object after an outcome is recorded
 * @param {Function} props.onRefused   called with the ApiError of a refused outcome
 * @param {Function} props.beginOutcome takes the screen's one change for this card's outcome; false: nothing is sent
 * @param {Function} props.endOutcome   gives it back once the outcome has its answer
 */
export function ResultCard({
  item,
  canChange,
  published,
  publishedElsewhere,
  disabled,
  busy,
  message,
  onDecide,
  onOutcome,
  onRefused,
  beginOutcome,
  endOutcome,
}) {
  const id = item.applicationId;
  const decision = decisionOf(item.decision);
  const outcome = outcomeOf(item.outcome);
  const kase = assessmentCaseOf(item);
  const caseInfo = ASSESSMENT_CASES[kase];
  const deciding = busy && busy.kind === 'decision' && busy.id === id;
  // Offered until the server said the results are published: then kept, locked, with the note written.
  const showOutcome = item.finished && (canChange || (publishedElsewhere && !published));

  let outcomeReason = null;
  if (published || publishedElsewhere)
    outcomeReason = 'The results are published: the outcome is read-only.';
  else if (!item.finished)
    outcomeReason =
      "The interview has not ended yet on the server's clock, so its outcome cannot be recorded yet. A final decision can be.";
  else if (!canChange) outcomeReason = 'Outcomes cannot be recorded from this screen now.';

  return (
    <li
      id={`result-${id}`}
      className={`schedule-row result-row is-${item.decision || 'undecided'}`}
      tabIndex={-1}
      data-decision={item.decision || ''}
      data-outcome={item.outcome}
      data-case={kase}
    >
      <div className="schedule-row-head">
        <h3 className="schedule-row-title">
          <span className="review-row-id">{id}</span> <span>{item.applicantName}</span>
        </h3>
        <div className="badge-row">
          <Badge tone={decision.tone}>
            {item.decision ? `Final decision: ${decision.label}` : 'No final decision yet'}
          </Badge>
        </div>
      </div>
      <dl className="schedule-row-facts">
        <div>
          <dt>Student ID</dt>
          <dd>{item.studentId}</dd>
        </div>
        <div>
          <dt>Position</dt>
          <dd>{item.positionTitle}</dd>
        </div>
        <div>
          <dt>Interview</dt>
          <dd>
            {item.startTime}–{item.endTime}, room {item.roomName}
          </dd>
        </div>
        <div>
          <dt>Interviewer</dt>
          <dd>{item.interviewerName}</dd>
        </div>
        <div>
          <dt>Interview ended</dt>
          <dd>{item.finished ? 'Yes' : 'Not yet'}</dd>
        </div>
      </dl>

      <div className="result-section">
        <h4>Assessment</h4>
        <p>
          <Badge tone={caseInfo.tone}>{caseInfo.label}</Badge>
        </p>
        {kase === 'assessed' ? (
          <AssessmentView assessment={item.assessment} />
        ) : (
          <p className="muted">{caseInfo.text}</p>
        )}
      </div>

      <div className="result-section">
        <h4 id={`outcome-${id}`} tabIndex={-1}>
          Interview outcome
        </h4>
        <p>
          <Badge tone={outcome.tone}>{outcome.label}</Badge>{' '}
          {item.outcomeNote ? (
            <span className="prose">Note: {item.outcomeNote}</span>
          ) : (
            <span className="muted">{outcome.text}</span>
          )}
        </p>
        {showOutcome ? (
          <OutcomeControls
            item={item}
            send={(value, note) => recordOutcome(id, { outcome: value, note })}
            onDone={onOutcome}
            onRefused={onRefused}
            disabled={disabled}
            locked={!canChange}
            begin={beginOutcome}
            end={endOutcome}
          />
        ) : null}
        {outcomeReason && !(canChange && item.finished) ? (
          <p className="muted">{outcomeReason}</p>
        ) : null}
      </div>

      <div className="result-section">
        <h4 id={`decision-${id}`} tabIndex={-1}>
          Final decision
        </h4>
        <p>
          {item.decision
            ? `${decision.label}, recorded ${formatInstant(item.decidedAt)}. `
            : 'No final decision yet. '}
          {published
            ? 'Published to the applicant.'
            : publishedElsewhere
              ? 'The results were published meanwhile: load them to see what the applicant sees.'
              : 'Not visible to the applicant until the results are published.'}
        </p>
        {canChange ? (
          <>
            <p className="muted">
              Your decision, whatever the interviewer recommended. It can be changed until the
              results are published, but not removed.
            </p>
            <div className="button-row">
              <button
                type="button"
                className="btn btn-primary"
                aria-label={
                  deciding && busy.decision === 'pass' ? undefined : `Record Pass for ${id}`
                }
                onClick={() => onDecide(id, 'pass')}
                disabled={disabled || item.decision === 'pass'}
              >
                {deciding && busy.decision === 'pass' ? 'Recording…' : 'Record Pass'}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                aria-label={
                  deciding && busy.decision === 'fail' ? undefined : `Record Fail for ${id}`
                }
                onClick={() => onDecide(id, 'fail')}
                disabled={disabled || item.decision === 'fail'}
              >
                {deciding && busy.decision === 'fail' ? 'Recording…' : 'Record Fail'}
              </button>
            </div>
          </>
        ) : null}
      </div>

      <div data-message tabIndex={-1} className="message-region" id={`result-message-${id}`}>
        {message && message.error ? (
          <ApiErrorAlert title={message.title} error={message.error}>
            <p>Nothing was changed for {id}.</p>
          </ApiErrorAlert>
        ) : null}
        {message && !message.error ? (
          <Alert tone="success" title={message.title}>
            <p>{message.text}</p>
          </Alert>
        ) : null}
      </div>
    </li>
  );
}
