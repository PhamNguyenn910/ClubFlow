import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../../components/Alert.jsx';
import { ApiErrorAlert } from '../../components/ApiErrorAlert.jsx';
import { Badge } from '../../components/Badge.jsx';
import { Field } from '../../components/Field.jsx';
import {
  CONFLICT_TYPES,
  applicantFree,
  assignmentProblems,
  interviewerFree,
  rowStatusOf,
} from '../../utils/schedule.js';

const TITLES = {
  edit: (id) => `Edit the interview of ${id}`,
  resolve: (id) => `Resolve the conflict of ${id}`,
  assign: (id) => `Assign a slot to ${id}`,
};
const spansOf = (list) =>
  list.length ? list.map((s) => `${s.startTime}–${s.endTime}`).join(', ') : 'no time';

/**
 * Edit, Resolve and + Assign Slot: one application's slot, interviewer and room. The choices come
 * from the server: every slot of the interview date (also outside the time window of the
 * generation), the interviewers assigned to the position in the interview setup, and the selected
 * rooms. A slot the applicant did not choose, or an interviewer not available for the whole slot,
 * stays visible with a label, but an assignment the returned data already shows to be invalid is
 * not sent (`assignmentProblems`). A choice that is only busy at that time is sent: the check then
 * shows the overlap as a conflict. The server still decides everything this data cannot.
 * `locked`: the schedule is known to be confirmed; the values stay for reference, nothing is sent.
 */
export function AssignmentEditor({
  editor,
  row,
  slots,
  setup,
  windows,
  generationWindow,
  busy,
  locked,
  onChange,
  onApply,
  onRemove,
  onCancel,
}) {
  const [local, setLocal] = useState({}); // what was found before sending, by field
  const { applicationId: id, mode, values, errors, failure } = editor;
  const status = rowStatusOf(row.status);
  const windowIds = Array.isArray(row.availabilityWindowIds) ? row.availabilityWindowIds : [];
  const chosen = windowIds.map((w) => windows[w]).filter(Boolean);
  const timesKnown = chosen.length === windowIds.length && chosen.length > 0;
  const slot = slots.find((s) => s.startTime === values.startTime) || null;
  const inside = timesKnown ? slots.filter((s) => applicantFree(chosen, s)) : slots;
  const outside = timesKnown ? slots.filter((s) => !applicantFree(chosen, s)) : [];
  const interviewers = (setup.interviewers || []).filter(
    (i) => Array.isArray(i.positionIds) && i.positionIds.includes(row.positionId),
  );
  const rooms = (setup.rooms || []).filter((r) => r.selected);
  const interviewerLabel = (i) => {
    const free = interviewerFree(i, slot);
    return `${i.fullName}, available ${spansOf(i.availability || [])}${
      free === false ? `; not available at ${slot.startTime}–${slot.endTime}` : ''
    }`;
  };
  // The chosen interviewer written out under the select: a select shows one line and cuts a
  // long choice on a narrow screen, and this text wraps.
  const picked = interviewers.find((i) => i.id === values.interviewerId);
  const chosenInterviewer = picked ? ` Chosen: ${interviewerLabel(picked)}.` : '';
  const assigned = row.status !== 'unassigned';
  const conflicts = Array.isArray(row.conflicts) ? row.conflicts : [];
  const errorAt = (key) => local[key] || errors[key];
  const localCount = Object.values(local).filter(Boolean).length;

  function change(key, value) {
    setLocal((current) => ({ ...current, [key]: undefined }));
    onChange(key, value);
  }
  function apply(event) {
    event.preventDefault();
    if (locked) return;
    const found = assignmentProblems(values, { row, slots, windows, setup });
    setLocal(found);
    if (Object.keys(found).length) {
      // Nothing is sent: the messages are next to the fields, the choices stay.
      const first = ['startTime', 'interviewerId', 'roomId'].find((key) => found[key]);
      document.getElementById(first)?.focus();
      return;
    }
    onApply({
      startTime: values.startTime,
      interviewerId: values.interviewerId,
      roomId: values.roomId,
    });
  }

  return (
    <section className="card editor" aria-labelledby="editor-title">
      <h2 id="editor-title" tabIndex={-1}>
        {TITLES[mode](id)}
      </h2>
      <dl className="facts">
        <div>
          <dt>Applicant</dt>
          <dd>
            {row.applicantName} ({row.studentId})
          </dd>
        </div>
        <div>
          <dt>Position</dt>
          <dd>{row.positionTitle}</dd>
        </div>
        <div>
          <dt>Availability chosen</dt>
          <dd>
            {windowIds
              .map((w) => (windows[w] ? `${windows[w].startTime}–${windows[w].endTime}` : w))
              .join(', ') || 'None returned'}
          </dd>
        </div>
        <div>
          <dt>Now</dt>
          <dd>
            <Badge tone={status.tone}>{status.label}</Badge>{' '}
            {assigned
              ? `${row.startTime}–${row.endTime}, ${row.interviewerName}, ${row.roomName}`
              : 'No interview'}
          </dd>
        </div>
      </dl>
      {row.status === 'unassigned' && row.reason ? (
        <p className="row-note row-note-reason">
          <strong>Why it has no interview:</strong> {row.reason}
        </p>
      ) : null}
      {conflicts.length ? (
        <div className="row-note row-note-conflict">
          <p>
            <strong>What it overlaps</strong>
          </p>
          <ul className="detail-list">
            {conflicts.map((c, i) => (
              <li key={`${c.type}-${c.withApplicationId}-${i}`}>
                {CONFLICT_TYPES[c.type] || c.type} as {c.withApplicationId}: {c.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div data-message tabIndex={-1} className="message-region" id="editor-message">
        {locked ? (
          <Alert tone="warning" title="The schedule is confirmed: nothing can be changed here">
            <p>
              The values below are what you chose for reference. They were not saved, and they can
              no longer be applied.
            </p>
          </Alert>
        ) : null}
        {localCount > 0 && !locked ? (
          <Alert tone="danger" title="This assignment cannot be used">
            <p>
              {localCount === 1
                ? 'One choice is missing or does not fit'
                : `${localCount} choices are missing or do not fit`}{' '}
              the applicant&apos;s windows, the interviewer&apos;s availability or the selected
              rooms. Nothing was sent; the messages are next to the fields.
            </p>
          </Alert>
        ) : null}
        {failure ? (
          <ApiErrorAlert
            title={
              failure.removing ? 'The interview was not taken away' : 'The change was not accepted'
            }
            error={failure.error}
            more={failure.others}
          >
            <p>
              {Object.keys(errors).length ? 'The messages are next to the fields. ' : ''}Your
              choices are still in the form. The list and your earlier unsaved changes are as they
              were.
            </p>
          </ApiErrorAlert>
        ) : null}
      </div>

      <form noValidate onSubmit={apply} aria-labelledby="editor-title">
        <fieldset className="form-shell" disabled={busy !== null || locked}>
          <div className="field-grid editor-fields">
            <Field
              as="select"
              label="Start time"
              name="startTime"
              value={values.startTime}
              onChange={(event) => change('startTime', event.target.value)}
              error={errorAt('startTime')}
              hint={`Any slot of the day, also outside the generation window (${generationWindow.windowStart}–${generationWindow.windowEnd}).`}
            >
              <option value="">Choose a slot</option>
              {slot || !values.startTime ? null : (
                <option value={values.startTime}>{values.startTime} (not a slot of the day)</option>
              )}
              {timesKnown ? (
                <>
                  <optgroup label="Inside the windows the applicant chose">
                    {inside.map((s) => (
                      <option key={s.startTime} value={s.startTime}>
                        {s.startTime}–{s.endTime}
                      </option>
                    ))}
                  </optgroup>
                  {outside.length ? (
                    <optgroup label="Outside the applicant's windows">
                      {outside.map((s) => (
                        <option key={s.startTime} value={s.startTime}>
                          {s.startTime}–{s.endTime}, applicant not available
                        </option>
                      ))}
                    </optgroup>
                  ) : null}
                </>
              ) : (
                inside.map((s) => (
                  <option key={s.startTime} value={s.startTime}>
                    {s.startTime}–{s.endTime}
                  </option>
                ))
              )}
            </Field>
            <Field
              as="select"
              label="Interviewer"
              name="interviewerId"
              value={values.interviewerId}
              onChange={(event) => change('interviewerId', event.target.value)}
              error={errorAt('interviewerId')}
              hint={
                interviewers.length
                  ? `Assigned to ${row.positionTitle} in the interview setup.${chosenInterviewer}`
                  : `No interviewer is assigned to ${row.positionTitle}.`
              }
            >
              <option value="">Choose an interviewer</option>
              {values.interviewerId && !interviewers.some((i) => i.id === values.interviewerId) ? (
                <option value={values.interviewerId}>
                  {values.interviewerId} (not assigned to this position)
                </option>
              ) : null}
              {interviewers.map((i) => (
                <option key={i.id} value={i.id}>
                  {interviewerLabel(i)}
                </option>
              ))}
            </Field>
            <Field
              as="select"
              label="Room"
              name="roomId"
              value={values.roomId}
              onChange={(event) => change('roomId', event.target.value)}
              error={errorAt('roomId')}
              hint="Rooms selected for the campaign. A room in use at that time can be chosen; the check then shows the overlap."
            >
              <option value="">Choose a room</option>
              {values.roomId && !rooms.some((r) => r.id === values.roomId) ? (
                <option value={values.roomId}>{values.roomId} (not selected)</option>
              ) : null}
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </Field>
          </div>
          {interviewers.length === 0 ? (
            <Alert tone="warning" title={`No interviewer for ${row.positionTitle}`}>
              <p>
                Assign an interviewer to this position in{' '}
                <Link to="/executive/interview-setup">Interview setup</Link> first.
              </p>
            </Alert>
          ) : null}
          <p className="muted">
            Apply and check sends this change together with your other unsaved changes to the
            server, which answers with the draft as it would be. A slot, interviewer or room that is
            only busy at that time is accepted and shown as a conflict. Nothing is saved until Save
            Changes.
          </p>
          {locked ? null : (
            <div className="button-row">
              <button type="submit" className="btn btn-primary">
                {busy === 'check' ? 'Checking…' : 'Apply and check'}
              </button>
              {assigned ? (
                <button type="button" className="btn btn-danger" onClick={onRemove}>
                  Remove the interview
                </button>
              ) : null}
              <button type="button" className="btn" onClick={onCancel}>
                Cancel
              </button>
            </div>
          )}
          {assigned && !locked ? (
            <p className="muted">
              Remove the interview takes the slot, interviewer and room away together. The
              application stays shortlisted and becomes unassigned.
            </p>
          ) : null}
        </fieldset>
        {locked ? (
          <div className="button-row">
            <button type="button" className="btn" onClick={onCancel}>
              Close
            </button>
          </div>
        ) : null}
      </form>
    </section>
  );
}
