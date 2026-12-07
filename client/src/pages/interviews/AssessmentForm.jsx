import { useRef, useState } from 'react';
import { submitAssessment } from '../../api/interviews.js';
import { Alert } from '../../components/Alert.jsx';
import { ApiErrorAlert } from '../../components/ApiErrorAlert.jsx';
import { Choice } from '../../components/Choice.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { Field } from '../../components/Field.jsx';
import { useFocusRequest } from '../../hooks/useFocusRequest.js';
import { fieldErrorsFrom } from '../../utils/fieldErrors.js';
import {
  COMMENTS_MAX,
  SCORE_FIELDS,
  assessmentBody,
  recommendationOf,
  validateAssessment,
} from '../../utils/interviews.js';

const EMPTY = {
  comments: '',
  positionFitScore: '',
  communicationScore: '',
  motivationScore: '',
  recommendation: '',
};
const PLACED = [
  'comments',
  'positionFitScore',
  'communicationScore',
  'motivationScore',
  'recommendation',
];
// Answers after which this interview takes no assessment from this screen any more.
const FINAL = ['ASSESSMENT_EXISTS', 'RESULTS_PUBLISHED', 'APPLICANT_ABSENT'];

/**
 * The one assessment of an interview (PO-07): the written assessment is required; the three
 * scores and the recommendation are optional and are sent as null when not given, never as 0.
 * The recommendation is advice: the Executive makes the final decision.
 *
 * @param {object}   props.interview     the interview object
 * @param {Function} props.onSubmitted   called with the API's 201 answer
 * @param {Function} props.onRefused     called with the ApiError of a refusal
 * @param {Function} props.onReload      loads the interview again
 * @param {boolean}  [props.locked]      the screen knows the assessment can no longer be submitted
 *                                       (the results were published meanwhile): what was written stays
 * @param {boolean}  [props.waiting]     another change of this interview (its outcome) is out
 * @param {Function} [props.begin]       asks the screen for its one change at a time; false: nothing is sent
 * @param {Function} [props.end]         tells the screen this change has its answer
 */
export function AssessmentForm({
  interview,
  onSubmitted,
  onRefused,
  onReload,
  locked = false,
  waiting = false,
  begin = () => true,
  end = () => {},
}) {
  const id = interview.applicationId;
  const rootRef = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [attempted, setAttempted] = useState(false);
  const [apiErrors, setApiErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [closedBy, setClosedBy] = useState(null); // the code of a refusal that settles it
  const [asking, setAsking] = useState(false);
  const [pending, setPending] = useState(false);
  const sending = useRef(false); // one request, even before the screen re-renders
  const focusOn = useFocusRequest(rootRef); // after the render, so a closing dialog does not take the focus back

  const local = attempted ? validateAssessment(values) : {};
  const errorAt = (key) => local[key] || apiErrors[key];
  const localCount = Object.keys(local).length;
  const unplaced = Object.entries(apiErrors)
    .filter(([path]) => !PLACED.includes(path))
    .map(([, message]) => message);

  function change(key, value) {
    setValues((current) => ({ ...current, [key]: value }));
    setApiErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }
  function start(event) {
    event.preventDefault();
    if (sending.current || closedBy || locked || waiting) return;
    setAttempted(true);
    setFailure(null);
    setApiErrors({});
    if (Object.keys(validateAssessment(values)).length) {
      focusOn('invalid'); // nothing is sent; the messages are next to the fields
      return;
    }
    setAsking(true);
  }
  async function submit() {
    if (sending.current) return;
    if (locked || closedBy || waiting || !begin()) {
      // the screen can no longer take it, or the outcome of this interview is being recorded: nothing is sent
      setAsking(false);
      return;
    }
    sending.current = true;
    setPending(true);
    try {
      const answer = await submitAssessment(id, assessmentBody(values));
      end();
      onSubmitted(answer);
    } catch (error) {
      end();
      sending.current = false;
      setPending(false);
      setAsking(false);
      setApiErrors(fieldErrorsFrom(error));
      setFailure(error);
      if (FINAL.includes(error.code)) setClosedBy(error.code);
      onRefused(error);
      focusOn('invalid');
    }
  }

  const given = SCORE_FIELDS.filter(([key]) => values[key] !== '');
  return (
    <form
      ref={rootRef}
      className="assessment-form"
      noValidate
      onSubmit={start}
      aria-labelledby="assessment-title"
    >
      {localCount > 0 || failure ? (
        <div data-message tabIndex={-1} className="message-region">
          {failure ? (
            <ApiErrorAlert title="The assessment was not submitted" error={failure} more={unplaced}>
              <p>
                {Object.keys(apiErrors).some((path) => PLACED.includes(path))
                  ? 'The messages are next to the fields. '
                  : ''}
                Everything you wrote is still in the form
                {closedBy ? ', for reference: it can no longer be submitted from here' : ''}.
              </p>
              {closedBy ? (
                <div className="button-row">
                  <button type="button" className="btn btn-secondary" onClick={onReload}>
                    Load the current state
                  </button>
                </div>
              ) : null}
            </ApiErrorAlert>
          ) : (
            <Alert tone="danger" title="The assessment was not submitted">
              <p>
                {localCount === 1 ? '1 field needs' : `${localCount} fields need`} attention.
                Nothing was sent, and your text is still in the form.
              </p>
            </Alert>
          )}
        </div>
      ) : null}
      <fieldset className="form-shell" disabled={pending || Boolean(closedBy) || locked}>
        <Field
          as="textarea"
          label="Written assessment (required)"
          name="comments"
          rows={7}
          value={values.comments}
          onChange={(event) => change('comments', event.target.value)}
          error={errorAt('comments')}
          hint={`What you observed in the interview. ${values.comments.trim().length} of ${COMMENTS_MAX} characters.`}
        />
        <fieldset className="choice-group">
          <legend>Scores from 1 (weak) to 5 (strong), each optional</legend>
          <div className="field-grid field-grid-3">
            {SCORE_FIELDS.map(([key, label]) => (
              <Field
                key={key}
                type="number"
                inputMode="numeric"
                min={1}
                max={5}
                step={1}
                label={`${label} (optional)`}
                name={key}
                value={values[key]}
                onChange={(event) => change(key, event.target.value)}
                error={errorAt(key)}
                hint="Leave empty to give no score"
              />
            ))}
          </div>
        </fieldset>
        <fieldset className="choice-group">
          <legend>Recommendation (optional)</legend>
          <p className="field-hint" id="recommendation-hint">
            Advice for the Executive, who makes the final decision. It is not the decision and is
            never shown to the applicant.
          </p>
          <div className="choice-list">
            {[
              ['', 'No recommendation'],
              ['pass', 'Recommend pass'],
              ['fail', 'Recommend fail'],
            ].map(([value, label]) => (
              <Choice
                key={value || 'none'}
                type="radio"
                name="recommendation"
                id={`recommendation-${value || 'none'}`}
                label={label}
                checked={values.recommendation === value}
                onChange={() => change('recommendation', value)}
                describedBy={
                  errorAt('recommendation')
                    ? 'recommendation-hint recommendation-error'
                    : 'recommendation-hint'
                }
                invalid={Boolean(errorAt('recommendation'))}
              />
            ))}
          </div>
          {errorAt('recommendation') ? (
            <p className="field-error" id="recommendation-error">
              {errorAt('recommendation')}
            </p>
          ) : null}
        </fieldset>
        {closedBy || locked ? (
          <p className="muted">
            What you wrote is kept here for reference. It was not submitted and can no longer be.
          </p>
        ) : (
          <>
            <p className="muted">
              One assessment per interview. It cannot be edited after it is submitted, and
              submitting it records the interview as completed.
            </p>
            <div className="button-row">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={waiting}
                aria-describedby={waiting ? 'assessment-waiting' : undefined}
              >
                {pending ? 'Submitting…' : 'Submit Assessment'}
              </button>
            </div>
            {waiting ? (
              <p className="muted" id="assessment-waiting">
                The outcome of this interview is being recorded. Submit Assessment is available
                again once it has its answer.
              </p>
            ) : null}
          </>
        )}
      </fieldset>
      <ConfirmDialog
        open={asking}
        title={`Submit the assessment of ${id}?`}
        confirmLabel={pending ? 'Submitting…' : 'Submit Assessment'}
        busy={pending}
        onConfirm={submit}
        onCancel={() => setAsking(false)}
      >
        <p>
          Only one assessment can be submitted for this interview, and it cannot be edited or
          withdrawn afterwards.
        </p>
        <p>
          {given.length
            ? `Scores given: ${given.map(([key, label]) => `${label} ${values[key]}`).join(', ')}.`
            : 'No score given.'}{' '}
          {values.recommendation
            ? `${recommendationOf(values.recommendation)}.`
            : 'No recommendation.'}
        </p>
        <p>
          The interview is recorded as completed. The Executive reads the assessment and makes the
          final decision.
        </p>
      </ConfirmDialog>
    </form>
  );
}
