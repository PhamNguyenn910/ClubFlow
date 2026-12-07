import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { saveInterviewSetup } from '../../api/interviewSetup.js';
import { Alert } from '../../components/Alert.jsx';
import { ApiErrorAlert } from '../../components/ApiErrorAlert.jsx';
import { Badge } from '../../components/Badge.jsx';
import { Choice } from '../../components/Choice.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { EmptyState } from '../../components/DataStates.jsx';
import { useFocusRequest } from '../../hooks/useFocusRequest.js';
import { formatDate } from '../../utils/dates.js';
import { durationsForEveryWindow, slotCover } from '../../utils/slots.js';
import {
  fieldErrorsFrom,
  fieldId,
  fieldPath,
  pinErrors,
  pinnedPath,
} from '../../utils/fieldErrors.js';
import {
  SLOT_MINUTES,
  emptySpan,
  sameSetup,
  setupBodyFrom,
  setupFormFrom,
  setupRisks,
  validateSetup,
} from '../../utils/setupForm.js';
import { InterviewerCard } from './InterviewerCard.jsx';

const SPANS = /^interviewers\[(\d+)\]\.availability$/;

/** "a", "a and b", "a, b and c" (or "or" in place of "and"). */
function listOf(items, word = 'and') {
  return items.length < 2
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} ${word} ${items[items.length - 1]}`;
}

/** The title of the slot note: no slot at all, windows no slot reaches, or slots across windows. */
function slotNoteTitle(note, minutes) {
  if (note.slots.length === 0) return `No ${minutes}-minute slot fits the availability windows`;
  if (note.none.length > 0) return `Some windows hold no ${minutes}-minute slot`;
  return note.across.length === 1
    ? `A ${minutes}-minute slot lies across windows that touch`
    : `Some ${minutes}-minute slots lie across windows that touch`;
}

/**
 * The interview setup form. `setup` is the setup object as the API last sent it and `campaign`
 * the published campaign; `form` holds what is in the inputs until Save Changes sends it.
 */
export function SetupEditor({ header, setup, campaign, onSaved, onReload }) {
  const rootRef = useRef(null);
  const focusOn = useFocusRequest(rootRef);
  const [form, setForm] = useState(() => setupFormFrom(setup));
  const [attempted, setAttempted] = useState(false);
  const [apiErrors, setApiErrors] = useState({}); // field messages of the API, under pinned paths
  const [failure, setFailure] = useState(null); // { error, hadFields }
  const [notice, setNotice] = useState(null); // 'saved' | 'discarded'
  const [pending, setPending] = useState(false);
  const [dialog, setDialog] = useState(null); // 'save' | 'discard'

  const positions = campaign.positions;
  const stored = useMemo(() => setupBodyFrom(setupFormFrom(setup)), [setup]);
  // Interviewers are only ever assigned to published positions, and the room list and the
  // interviewer accounts are never empty. An answer that says otherwise is not the whole setup;
  // saving it back would wipe the rest.
  const incomplete =
    setup.rooms.length === 0 ||
    setup.interviewers.length === 0 ||
    setup.interviewers.some((interviewer) =>
      interviewer.positionIds.some((id) => !positions.some((p) => p.id === id)),
    );
  const readOnly = setup.locked || incomplete;
  const dirty = !sameSetup(setupBodyFrom(form), stored);
  const risks = setupRisks(form, setup);
  // Where the chosen duration leaves availability windows without a slot of their own
  // (06-schedule.md, Slots): a slot may lie across windows that touch, for an applicant who chose
  // all of them. A note only: the API accepts every duration, and a shorter one can be chosen
  // when generating.
  const windows = campaign.availabilityWindows || [];
  const cover = windows.length && form.slotMinutes ? slotCover(windows, form.slotMinutes) : null;
  const slotNote = cover && (cover.none.length > 0 || cover.across.length > 0) ? cover : null;
  const fitting = slotNote ? durationsForEveryWindow(windows, SLOT_MINUTES) : [];

  const localErrors = attempted ? validateSetup(form) : {};
  const keyOf = (listPath, index) => {
    const m = SPANS.exec(listPath);
    const row =
      m && form.interviewers[Number(m[1])]
        ? form.interviewers[Number(m[1])].availability[index]
        : null;
    return row ? row.key : undefined;
  };
  const errorAt = (path) => localErrors[path] || apiErrors[pinnedPath(path, keyOf)];
  /** The message of a group of checkboxes: its own, or the first one about an entry of its list. */
  const groupError = (path) =>
    errorAt(path) || (Object.entries(apiErrors).find(([p]) => p.startsWith(`${path}[`)) || [])[1];
  const localCount = Object.keys(localErrors).length;

  const isPlaced = (path) =>
    path === 'slotMinutes' ||
    path === 'roomIds' ||
    path.startsWith('roomIds[') ||
    form.interviewers.some(
      (interviewer, i) =>
        path === `interviewers[${i}].positionIds` ||
        path.startsWith(`interviewers[${i}].positionIds[`) ||
        path === `interviewers[${i}].availability` ||
        interviewer.availability.some(
          (row) =>
            path === `interviewers[${i}].availability[#${row.key}].startTime` ||
            path === `interviewers[${i}].availability[#${row.key}].endTime`,
        ),
    );
  const unplaced = Object.entries(apiErrors)
    .filter(([path]) => !isPlaced(path))
    .map(([, message]) => message);
  const showFailure = failure && (!failure.hadFields || Object.keys(apiErrors).length > 0);

  // ---------------------------------------------------------------- editing

  const forget = (matches) =>
    setApiErrors((current) =>
      Object.keys(current).some(matches)
        ? Object.fromEntries(Object.entries(current).filter(([path]) => !matches(path)))
        : current,
    );
  const changeInterviewer = (index, update) =>
    setForm((current) => ({
      ...current,
      interviewers: current.interviewers.map((interviewer, i) =>
        i === index ? update(interviewer) : interviewer,
      ),
    }));

  function chooseSlot(minutes) {
    setForm((current) => ({ ...current, slotMinutes: minutes }));
    forget((path) => path === 'slotMinutes');
  }
  function toggleRoom(id, on) {
    // kept in the order of the room list
    setForm((current) => ({
      ...current,
      roomIds: setup.rooms
        .map((room) => room.id)
        .filter((roomId) => (roomId === id ? on : current.roomIds.includes(roomId))),
    }));
    forget((path) => path === 'roomIds' || path.startsWith('roomIds['));
  }
  function togglePosition(index, id, on) {
    changeInterviewer(index, (interviewer) => ({
      ...interviewer,
      positionIds: positions
        .map((p) => p.id)
        .filter((positionId) =>
          positionId === id ? on : interviewer.positionIds.includes(positionId),
        ),
    }));
    forget((path) => path.startsWith(`interviewers[${index}].positionIds`));
  }
  function changeSpan(index, key, field, value) {
    changeInterviewer(index, (interviewer) => ({
      ...interviewer,
      availability: interviewer.availability.map((row) =>
        row.key === key ? { ...row, [field]: value } : row,
      ),
    }));
    forget((path) => path === `interviewers[${index}].availability[#${key}].${field}`);
  }
  function addSpan(index) {
    const place = form.interviewers[index].availability.length;
    changeInterviewer(index, (interviewer) => ({
      ...interviewer,
      availability: [...interviewer.availability, emptySpan()],
    }));
    forget((path) => path === `interviewers[${index}].availability`);
    focusOn({ id: fieldId(fieldPath('interviewers', index, 'availability', place, 'startTime')) });
  }
  function removeSpan(index, key) {
    const rows = form.interviewers[index].availability;
    const place = rows.findIndex((row) => row.key === key);
    changeInterviewer(index, (interviewer) => ({
      ...interviewer,
      availability: interviewer.availability.filter((row) => row.key !== key),
    }));
    forget(
      (path) =>
        path === `interviewers[${index}].availability` ||
        path.startsWith(`interviewers[${index}].availability[#${key}]`),
    );
    // the span that moved into its place, or the last one, or the Add button
    focusOn({
      id: `interviewers-${index}-availability-${Math.min(place, rows.length - 2)}-remove`,
      orId: `interviewers-${index}-availability-add`,
    });
  }

  // ---------------------------------------------------------------- saving

  /** Save Changes was pressed: check the form, and ask first when a draft schedule could lose assignments. */
  function startSaving() {
    if (pending || readOnly) return;
    setNotice(null);
    setFailure(null);
    setApiErrors({});
    setAttempted(true);
    if (Object.keys(validateSetup(form)).length > 0) {
      focusOn('invalid'); // nothing is sent; the messages are next to the fields
      return;
    }
    if (
      risks.durationChanged ||
      risks.roomsRemoved ||
      risks.positionsRemoved ||
      risks.availabilityReduced
    )
      setDialog('save');
    else save();
  }

  /** PUT /api/interview-setup with the whole form; the answer replaces what is on the screen. */
  async function save() {
    if (pending) return;
    setPending(true);
    try {
      const answer = await saveInterviewSetup(setupBodyFrom(form));
      onSaved(answer);
      setForm(setupFormFrom(answer));
      setAttempted(false);
      setNotice('saved');
      focusOn('message');
    } catch (error) {
      const fields = pinErrors(fieldErrorsFrom(error), keyOf);
      setApiErrors(fields);
      setFailure({ error, hadFields: Object.keys(fields).length > 0 });
      focusOn('invalid');
    } finally {
      setPending(false);
      setDialog(null);
    }
  }

  function discardEdits() {
    setForm(setupFormFrom(setup));
    setAttempted(false);
    setApiErrors({});
    setFailure(null);
    setNotice('discarded');
    setDialog(null);
    focusOn('message');
  }

  // ---------------------------------------------------------------- screen

  const slotError = errorAt('slotMinutes');
  const roomsError = groupError('roomIds');
  return (
    <div className="page-stack" ref={rootRef}>
      {header}

      {notice || showFailure || localCount > 0 ? (
        <div data-message tabIndex={-1} className="message-region">
          {notice === 'saved' ? (
            <Alert tone="success" title="Interview setup saved">
              <p>The form shows the setup as the server stored it.</p>
            </Alert>
          ) : null}
          {notice === 'discarded' ? (
            <Alert tone="info" title="Unsaved edits discarded">
              <p>The form shows the setup as it is stored on the server.</p>
            </Alert>
          ) : null}
          {showFailure ? (
            <ApiErrorAlert
              title="The interview setup was not saved"
              error={failure.error}
              more={unplaced}
            >
              <p>
                {failure.hadFields ? 'The messages are next to the fields. ' : ''}Your values are
                still in the form.
              </p>
              {failure.error.code === 'SCHEDULE_CONFIRMED' ? (
                <div className="button-row">
                  <button type="button" className="btn btn-secondary" onClick={onReload}>
                    Load the current setup
                  </button>
                </div>
              ) : null}
            </ApiErrorAlert>
          ) : null}
          {!showFailure && localCount > 0 ? (
            <Alert tone="danger" title="The interview setup was not saved">
              <p>
                {localCount === 1 ? '1 field needs' : `${localCount} fields need`} attention.
                Nothing was sent, and your values are still in the form.
              </p>
            </Alert>
          ) : null}
        </div>
      ) : null}

      {setup.locked ? (
        <Alert tone="info" title="This setup is read-only">
          <p>
            The interview schedule has been confirmed, so the setup can be read but no longer
            changed.
          </p>
        </Alert>
      ) : null}
      {incomplete ? (
        <EmptyState title="No rooms or interviewers to set up">
          <p>
            The server&apos;s answer lists no rooms, no interviewers, or interviewers assigned to
            positions that the campaign does not list. Saving is switched off, so that the stored
            setup is not replaced with an empty one.
          </p>
          <div className="button-row">
            <button type="button" className="btn btn-secondary" onClick={onReload}>
              Load again
            </button>
          </div>
        </EmptyState>
      ) : null}

      <section className="card" aria-labelledby="day-title">
        <h2 id="day-title">Interview day</h2>
        <dl className="facts">
          <div>
            <dt>Campaign</dt>
            <dd>{campaign.name}</dd>
          </div>
          <div>
            <dt>Interview date</dt>
            <dd>
              {setup.interviewDate ? (
                <time dateTime={setup.interviewDate}>{formatDate(setup.interviewDate)}</time>
              ) : (
                'Not set'
              )}
            </dd>
          </div>
          <div>
            <dt>Edits on this page</dt>
            <dd>{dirty ? <Badge tone="warning">Not saved yet</Badge> : 'No unsaved edits'}</dd>
          </div>
        </dl>
        <p className="muted">
          The interview date and the availability windows of applicants belong to the campaign and
          are changed in <Link to="/executive/campaign">Manage campaign</Link>. All times are
          Vietnam time (UTC+7).
        </p>
      </section>

      <form
        className="page-stack"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          startSaving();
        }}
      >
        <fieldset className="form-shell" disabled={pending || readOnly}>
          <section className="card" aria-labelledby="slot-title">
            <h2 id="slot-title">Slot duration</h2>
            <fieldset className="choice-group">
              <legend>Length of one interview</legend>
              <div className="choice-list">
                {SLOT_MINUTES.map((minutes) => (
                  <Choice
                    key={minutes}
                    type="radio"
                    name="slotMinutes"
                    id={`slotMinutes-${minutes}`}
                    label={`${minutes} minutes`}
                    checked={form.slotMinutes === minutes}
                    onChange={() => chooseSlot(minutes)}
                    invalid={Boolean(slotError)}
                    describedBy={slotError ? 'slotMinutes-error' : 'slotMinutes-note'}
                  />
                ))}
              </div>
              {slotError ? (
                <p className="field-error" id="slotMinutes-error">
                  {slotError}
                </p>
              ) : null}
            </fieldset>
            <p className="muted" id="slotMinutes-note">
              One duration applies to every interview. Changing it clears every assignment of a
              draft schedule, because an interview of another length occupies another time span.
            </p>
            {slotNote && !readOnly ? (
              <Alert tone="warning" title={slotNoteTitle(slotNote, form.slotMinutes)}>
                {slotNote.slots.length === 0 ? (
                  <p>
                    None of the availability windows ({listOf(slotNote.none)}) can hold an interview
                    of {form.slotMinutes} minutes
                    {slotNote.touching.length > 0
                      ? ', even together with the windows they touch,'
                      : ','}{' '}
                    so Generate Draft would be refused with this duration.
                  </p>
                ) : null}
                {slotNote.slots.length > 0 && slotNote.none.length > 0 ? (
                  <p>
                    {listOf(slotNote.none)} {slotNote.none.length === 1 ? 'holds' : 'hold'} no
                    interview of {form.slotMinutes} minutes
                    {slotNote.none.some((w) => slotNote.touching.includes(w))
                      ? `, even together with the windows ${slotNote.none.length === 1 ? 'it touches' : 'they touch'}:`
                      : ':'}{' '}
                    an applicant who chose only such windows cannot be placed.
                  </p>
                ) : null}
                {slotNote.across.length > 0 ? (
                  <>
                    <p>
                      {slotNote.across.length === 1 ? 'This slot lies' : 'These slots lie'} across
                      windows that touch, so an applicant can be placed in{' '}
                      {slotNote.across.length === 1 ? 'it' : 'one'} only if they chose every window
                      it lies across:
                    </p>
                    <ul className="detail-list">
                      {slotNote.across.map((item) => (
                        <li key={item.slot}>
                          {item.slot}: windows {listOf(item.windows)}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
                <p>
                  Slots are counted from the start of the earliest window in steps of the slot
                  duration.
                  {fitting.length > 0
                    ? ` Every window holds a slot of its own with ${listOf(fitting.map(String), 'or')} minutes.`
                    : ''}
                </p>
              </Alert>
            ) : null}
            {risks.durationChanged && !readOnly ? (
              <Alert
                tone="warning"
                title={`Changed from ${setup.slotMinutes} to ${form.slotMinutes} minutes`}
              >
                <p>
                  Saving this clears every assignment of a draft schedule, if one exists. Saving
                  does not generate a schedule again.
                </p>
              </Alert>
            ) : null}
          </section>

          <section className="card" aria-labelledby="rooms-title">
            <h2 id="rooms-title">Rooms</h2>
            {setup.rooms.length === 0 ? (
              <EmptyState title="No rooms were returned">
                <p>The room list comes from the server. Without it no room can be selected.</p>
              </EmptyState>
            ) : (
              <fieldset className="choice-group">
                <legend>Rooms used on the interview day</legend>
                <div className="choice-list">
                  {setup.rooms.map((room) => (
                    <Choice
                      key={room.id}
                      id={`roomIds-${room.id}`}
                      label={room.name}
                      checked={form.roomIds.includes(room.id)}
                      onChange={(event) => toggleRoom(room.id, event.target.checked)}
                      invalid={Boolean(roomsError)}
                      describedBy={roomsError ? 'roomIds-error' : undefined}
                    />
                  ))}
                </div>
                {roomsError ? (
                  <p className="field-error" id="roomIds-error">
                    {roomsError}
                  </p>
                ) : null}
              </fieldset>
            )}
            <p className="muted">
              At least one room is needed. Taking a room away clears the assignments of a draft
              schedule that use it.
            </p>
          </section>

          <section className="section" aria-labelledby="interviewers-title">
            <h2 id="interviewers-title">Interviewers</h2>
            <p className="muted">
              Each interviewer is assigned to the published positions they interview for, and gives
              the spans of the interview day in which they are available. Taking a position or a
              span away clears the assignments of a draft schedule that no longer fit.
            </p>
            {setup.interviewers.length === 0 ? (
              <EmptyState title="No interviewers were returned">
                <p>
                  The interviewer accounts come from the server. Without them nothing can be
                  assigned.
                </p>
              </EmptyState>
            ) : (
              <ul className="row-list">
                {setup.interviewers.map((person, i) => (
                  <li key={person.id}>
                    <InterviewerCard
                      index={i}
                      person={person}
                      values={form.interviewers[i]}
                      positions={positions}
                      readOnly={readOnly}
                      errorAt={errorAt}
                      positionsError={groupError(fieldPath('interviewers', i, 'positionIds'))}
                      onTogglePosition={(id, on) => togglePosition(i, id, on)}
                      onChangeSpan={(key, field, value) => changeSpan(i, key, field, value)}
                      onAddSpan={() => addSpan(i)}
                      onRemoveSpan={(key) => removeSpan(i, key)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </fieldset>

        {readOnly ? null : (
          <section className="card" aria-labelledby="save-title">
            <h2 id="save-title">Save the setup</h2>
            <p className="muted">
              Save Changes sends the slot duration, the selected rooms and every interviewer in one
              request. It does not generate a schedule.
            </p>
            <div className="button-row">
              <button type="submit" className="btn btn-primary" disabled={pending}>
                {pending ? 'Saving…' : 'Save Changes'}
              </button>
              {dirty ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => setDialog('discard')}
                  disabled={pending}
                >
                  Discard unsaved edits
                </button>
              ) : null}
            </div>
          </section>
        )}
      </form>

      <ConfirmDialog
        open={dialog === 'save'}
        title="Save these changes?"
        confirmLabel={pending ? 'Saving…' : 'Save Changes'}
        busy={pending}
        onConfirm={save}
        onCancel={() => setDialog(null)}
      >
        {risks.durationChanged ? (
          <p>
            The slot duration changes from {setup.slotMinutes} to {form.slotMinutes} minutes. If a
            draft schedule exists, every assignment in it is cleared.
          </p>
        ) : (
          <p>
            A room, a position or a part of an availability that the stored setup has is taken away.
            If a draft schedule exists, the assignments that no longer fit are cleared.
          </p>
        )}
        <p>
          Saving does not generate a schedule again. A confirmed schedule cannot be changed this
          way.
        </p>
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === 'discard'}
        title="Discard unsaved edits?"
        confirmLabel="Discard unsaved edits"
        onConfirm={discardEdits}
        onCancel={() => setDialog(null)}
      >
        <p>
          The edits made on this page since the last save are lost. The setup stored on the server
          does not change.
        </p>
      </ConfirmDialog>
    </div>
  );
}
