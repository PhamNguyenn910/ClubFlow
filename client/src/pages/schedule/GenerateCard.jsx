import { Link } from 'react-router-dom';
import { Alert } from '../../components/Alert.jsx';
import { ApiErrorAlert } from '../../components/ApiErrorAlert.jsx';
import { Field } from '../../components/Field.jsx';
import { formatDate, formatInstant } from '../../utils/dates.js';
import { SLOT_MINUTES, countRows } from '../../utils/schedule.js';

const PLACED = ['date', 'windowStart', 'windowEnd', 'slotMinutes'];

/**
 * The scheduling parameters and Generate Draft: the date, the time window and the slot duration
 * (C8). The date can only be the campaign's interview date, chosen in Manage campaign and locked
 * from the first application (06-schedule.md, `date`); the field offers it and the form refuses
 * any other date before sending. The server cuts the slots and places the interviews (First-Fit).
 */
export function GenerateCard({
  stored,
  form,
  errors,
  onChange,
  onGenerate,
  busy,
  disabledReason,
  result,
  setupProblem,
  onRetrySetup,
  interviewDate,
}) {
  const p = stored.parameters;
  if (stored.state === 'confirmed') {
    return (
      <section className="card" aria-labelledby="parameters-title">
        <h2 id="parameters-title">Scheduling parameters</h2>
        <dl className="facts">
          <div>
            <dt>Interview date</dt>
            <dd>
              <time dateTime={p.date}>{formatDate(p.date)}</time>
            </dd>
          </div>
          <div>
            <dt>Generated for</dt>
            <dd>
              {p.windowStart}–{p.windowEnd}
            </dd>
          </div>
          <div>
            <dt>Slot duration</dt>
            <dd>{p.slotMinutes} minutes</dd>
          </div>
        </dl>
        <p className="muted">
          The schedule is confirmed, so it cannot be generated again and its slot duration stays as
          it is.
        </p>
      </section>
    );
  }

  const unplaced = Object.entries(errors)
    .filter(([path]) => !PLACED.includes(path))
    .map(([, message]) => message);
  const known = SLOT_MINUTES.map(String).includes(form.slotMinutes);
  const generated = result && result.answer ? result.answer : null;
  const counts = generated ? countRows(generated.rows || []) : null;

  return (
    <section className="card" aria-labelledby="parameters-title">
      <h2 id="parameters-title">Scheduling parameters</h2>
      <p className="muted">
        Generate Draft places every shortlisted application with First-Fit: applications in order of
        submission, each in the earliest slot inside the time window where the applicant, an
        interviewer for the position and a selected room are all free. Nothing is moved afterwards
        to make room, so an application can stay unassigned, with the reason.
      </p>
      <p className="muted">
        {stored.state === 'none'
          ? 'No draft has been generated yet. The window below starts as the whole of the availability windows of the campaign.'
          : 'Generating again replaces the whole draft, interviews assigned by hand included.'}
      </p>
      <form
        noValidate
        aria-labelledby="parameters-title"
        onSubmit={(event) => {
          event.preventDefault();
          onGenerate();
        }}
      >
        <fieldset className="form-shell" disabled={busy !== null || Boolean(disabledReason)}>
          <div className="field-grid schedule-params">
            <Field
              label="Interview date"
              name="date"
              type="date"
              value={form.date}
              min={interviewDate || undefined}
              max={interviewDate || undefined}
              onChange={(event) => onChange('date', event.target.value)}
              error={errors.date}
              hint={
                interviewDate
                  ? `The campaign's interview date, ${formatDate(interviewDate)}, is the only one: it is chosen in Manage campaign, applicants chose their windows for it, and it is locked from the first application.`
                  : 'The interview date of the campaign.'
              }
            />
            <Field
              label="Time window from"
              name="windowStart"
              type="time"
              value={form.windowStart}
              onChange={(event) => onChange('windowStart', event.target.value)}
              error={errors.windowStart}
              hint="Vietnam time"
            />
            <Field
              label="Time window until"
              name="windowEnd"
              type="time"
              value={form.windowEnd}
              onChange={(event) => onChange('windowEnd', event.target.value)}
              error={errors.windowEnd}
              hint="Vietnam time, later than the start"
            />
            <Field
              as="select"
              label="Slot duration"
              name="slotMinutes"
              value={form.slotMinutes}
              onChange={(event) => onChange('slotMinutes', event.target.value)}
              error={errors.slotMinutes}
              hint="One duration for the whole campaign"
            >
              {known ? null : <option value="">Choose a duration</option>}
              {SLOT_MINUTES.map((m) => (
                <option key={m} value={String(m)}>
                  {m} minutes
                </option>
              ))}
            </Field>
          </div>
          <p className="muted">
            The time window only narrows the slots First-Fit may use. An interview assigned by hand
            may use any slot of the day. The slot duration chosen here becomes the slot duration of
            the campaign, also in Interview setup.
          </p>
          <div className="button-row">
            <button type="submit" className="btn btn-primary">
              {busy === 'generate' ? 'Generating…' : 'Generate Draft'}
            </button>
          </div>
        </fieldset>
      </form>
      {disabledReason ? (
        <p className="muted">
          {disabledReason}
          {disabledReason.startsWith('No application') ? (
            <>
              {' '}
              <Link to="/executive/applications">Go to Application Review</Link> to shortlist
              applications.
            </>
          ) : null}
        </p>
      ) : null}
      <div data-message tabIndex={-1} className="message-region" id="generate-message">
        {result && result.error ? (
          <ApiErrorAlert title="No draft was generated" error={result.error} more={unplaced}>
            <p>
              {Object.keys(errors).some((path) => PLACED.includes(path))
                ? 'The messages are next to the fields. '
                : ''}
              The values you entered are still in the form, and the draft did not change.
            </p>
            {result.error.code === 'NO_SHORTLISTED_APPLICATIONS' ? (
              <p>
                <Link to="/executive/applications">Go to Application Review</Link>
              </p>
            ) : null}
          </ApiErrorAlert>
        ) : null}
        {generated ? (
          <Alert tone="success" title="Draft generated">
            <p>
              {counts.proposed} proposed and {counts.unassigned} unassigned for{' '}
              {generated.parameters.windowStart}–{generated.parameters.windowEnd} in slots of{' '}
              {generated.parameters.slotMinutes} minutes, generated at{' '}
              {formatInstant(generated.generatedAt)}. The previous draft was replaced.
              {result.durationChanged
                ? ` The slot duration of the campaign is now ${generated.parameters.slotMinutes} minutes; Interview setup shows the same value.`
                : ''}
            </p>
          </Alert>
        ) : null}
        {setupProblem ? (
          <Alert tone="warning" title="The interview setup could not be read again">
            <p>
              The schedule is up to date, but the slot editor still offers the interviewers and
              rooms loaded earlier. {setupProblem.message}
            </p>
            <div className="button-row">
              <button type="button" className="btn btn-secondary" onClick={onRetrySetup}>
                Retry
              </button>
            </div>
          </Alert>
        ) : null}
      </div>
    </section>
  );
}
