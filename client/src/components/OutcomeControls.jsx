import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFocusRequest } from '../hooks/useFocusRequest.js';
import { fieldErrorsFrom } from '../utils/fieldErrors.js';
import { NOTE_MAX, outcomeOf } from '../utils/interviews.js';
import { Alert } from './Alert.jsx';
import { ApiErrorAlert } from './ApiErrorAlert.jsx';
import { ConfirmDialog } from './ConfirmDialog.jsx';
import { Field } from './Field.jsx';

/**
 * Records the outcome of one interview with PUT /api/interviews/:applicationId/outcome: the
 * interview took place (completed), or the applicant did not attend (no_show), with an optional
 * note. Used by the assigned Interviewer and by the Executive. The parent decides whether the
 * actions are offered at all (the interview has ended, the results are not published); the
 * server still refuses what it does not allow, and the note stays in the box when it does.
 *
 * @param {object}   props.item       the interview or result item: applicationId, outcome, assessment
 * @param {Function} props.send       (outcome, note) => Promise of the API's answer
 * @param {Function} props.onDone     called with the API's answer after a success
 * @param {Function} [props.onRefused] called with the ApiError of a refusal
 * @param {boolean}  [props.disabled] another change of the screen is under way
 * @param {boolean}  [props.locked]   the server said the results are published: the note and the
 *                                    last message stay for reference, nothing can be recorded
 * @param {Function} [props.begin]    asks the screen for its one change at a time; false: another
 *                                    change of the screen is out, nothing is sent
 * @param {Function} [props.end]      tells the screen this change has its answer
 */
export function OutcomeControls({
  item,
  send,
  onDone,
  onRefused = () => {},
  disabled = false,
  locked = false,
  begin = () => true,
  end = () => {},
}) {
  const [note, setNote] = useState('');
  const [failure, setFailure] = useState(null); // { error, fields }
  const [recorded, setRecorded] = useState(null); // the outcome just recorded
  const [pending, setPending] = useState(null); // 'completed' | 'no_show' while its request is out
  const [asking, setAsking] = useState(null); // the outcome waiting for confirmation
  const busy = useRef(false);
  const rootRef = useRef(null);
  const focusOn = useFocusRequest(rootRef); // after the render, so a closing dialog does not take the focus back
  const id = item.applicationId;
  const noteName = `outcome-note-${id}`;
  const current = item.outcome;
  const hasAssessment = Boolean(item.assessment && item.assessment.submittedAt);
  const tooLong = note.trim().length > NOTE_MAX;
  const noteError = tooLong
    ? `The note must be at most ${NOTE_MAX} characters (now ${note.trim().length}).`
    : failure && failure.fields.note;

  function start(outcome) {
    if (busy.current || disabled || locked) return;
    setFailure(null);
    setRecorded(null);
    if (tooLong) {
      focusOn({ id: noteName });
      return;
    }
    // A no-show, and any change of an outcome already recorded, is asked first.
    if (outcome === 'no_show' || current !== 'pending') setAsking(outcome);
    else record(outcome);
  }
  async function record(outcome) {
    if (busy.current) return;
    if (disabled || locked || !begin()) {
      // another change of the screen is out (or the screen is read-only now): nothing is sent
      setAsking(null);
      return;
    }
    busy.current = true;
    setPending(outcome);
    try {
      const answer = await send(outcome, note.trim() ? note : null);
      setNote('');
      setRecorded(outcome);
      onDone(answer);
      focusOn({ id: `outcome-message-${id}` });
    } catch (error) {
      setFailure({ error, fields: fieldErrorsFrom(error) });
      onRefused(error);
      focusOn({ id: fieldErrorsFrom(error).note ? noteName : `outcome-message-${id}` });
    } finally {
      busy.current = false;
      setPending(null);
      setAsking(null);
      end();
    }
  }

  const changing = current !== 'pending';
  const canComplete = current !== 'completed';
  const canNoShow = current !== 'no_show' && !hasAssessment;
  if (!canComplete && !canNoShow && !locked) {
    // Completed with an assessment: no other outcome is allowed, so there is nothing to record.
    return (
      <p className="muted">
        Completed, with a submitted assessment: an interview with an assessment cannot be recorded
        as a no-show, so there is nothing more to record.
      </p>
    );
  }
  return (
    <div className="outcome-controls" ref={rootRef}>
      <Field
        as="textarea"
        label={`Note with the outcome of ${id} (optional)`}
        name={noteName}
        rows={2}
        value={note}
        onChange={(event) => {
          setNote(event.target.value);
          if (failure && failure.fields.note) setFailure({ ...failure, fields: {} });
        }}
        error={noteError || undefined}
        hint={
          locked
            ? 'Kept here for reference: it was not recorded and can no longer be.'
            : `At most ${NOTE_MAX} characters; ${note.trim().length} used. Sent with the outcome you record.`
        }
        disabled={disabled || locked || pending !== null}
      />
      {locked ? null : (
        <div className="button-row">
          {canComplete ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => start('completed')}
              disabled={disabled || pending !== null}
            >
              {pending === 'completed' ? 'Recording…' : `Mark ${id} completed`}
            </button>
          ) : null}
          {canNoShow ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => start('no_show')}
              disabled={disabled || pending !== null}
            >
              {pending === 'no_show' ? 'Recording…' : `Mark ${id} as no-show`}
            </button>
          ) : null}
        </div>
      )}
      {hasAssessment && !locked ? (
        <p className="muted">
          An interview with a submitted assessment cannot be recorded as a no-show.
        </p>
      ) : null}
      <div data-message tabIndex={-1} className="message-region" id={`outcome-message-${id}`}>
        {failure ? (
          <ApiErrorAlert title={`The outcome of ${id} was not recorded`} error={failure.error}>
            <p>
              {failure.fields.note ? 'The message is next to the note. ' : ''}Your note is still in
              the box.
            </p>
          </ApiErrorAlert>
        ) : null}
        {recorded ? (
          <Alert tone="success" title={`Outcome of ${id} recorded: ${outcomeOf(recorded).label}`}>
            <p>
              {recorded === 'completed'
                ? 'This does not create an assessment.'
                : "An absent applicant's interview takes no assessment."}
            </p>
          </Alert>
        ) : null}
      </div>
      {/* In the document's body, not inside the card: its heading would otherwise break the card's heading order. */}
      {createPortal(
        <ConfirmDialog
          open={asking !== null}
          title={
            asking === 'no_show'
              ? `Record ${id} as a no-show?`
              : `Record the interview of ${id} as completed?`
          }
          confirmLabel={
            pending ? 'Recording…' : asking === 'no_show' ? 'Record no-show' : 'Record completed'
          }
          busy={pending !== null}
          onConfirm={() => record(asking)}
          onCancel={() => setAsking(null)}
        >
          {asking === 'no_show' ? (
            <p>
              The applicant is recorded as not having attended. An absent applicant&apos;s interview
              takes no assessment.
            </p>
          ) : (
            <p>
              The interview is recorded as having taken place. This does not create an assessment:
              the interviewer can still submit one until the results are published.
            </p>
          )}
          {changing ? <p>This replaces the outcome {outcomeOf(current).label}.</p> : null}
          <p>
            The outcome can be changed between completed and no-show until the results are
            published.
          </p>
        </ConfirmDialog>,
        document.body,
      )}
    </div>
  );
}
