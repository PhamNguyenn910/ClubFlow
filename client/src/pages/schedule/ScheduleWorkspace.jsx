import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isAborted } from '../../api/client.js';
import { getInterviewSetup } from '../../api/interviewSetup.js';
import {
  checkScheduleDraft,
  confirmSchedule,
  exportSchedule,
  generateSchedule,
  saveScheduleDraft,
} from '../../api/schedule.js';
import { Alert } from '../../components/Alert.jsx';
import { ApiErrorAlert } from '../../components/ApiErrorAlert.jsx';
import { Badge } from '../../components/Badge.jsx';
import { EmptyState } from '../../components/DataStates.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { useFocusRequest } from '../../hooks/useFocusRequest.js';
import { useLeaveGuard } from '../../hooks/useLeaveGuard.js';
import { windowsById } from '../../utils/applicationStatus.js';
import { formatDate, formatInstant } from '../../utils/dates.js';
import { fieldErrorsFrom } from '../../utils/fieldErrors.js';
import { saveBlob } from '../../utils/files.js';
import {
  FIELD_NAMES,
  ROW_STATUSES,
  SCHEDULE_STATES,
  SLOT_MINUTES,
  assignmentOf,
  countRows,
  rowFieldOf,
  validateGeneration,
} from '../../utils/schedule.js';
import { durationsForEveryWindow } from '../../utils/slots.js';
import { AssignmentEditor } from './AssignmentEditor.jsx';
import { BlockerList } from './BlockerList.jsx';
import { GenerateCard } from './GenerateCard.jsx';
import { ScheduleRows } from './ScheduleRows.jsx';

/** "15 or 20": the durations as the note writes them. */
const listOf = (items) =>
  items.length < 2
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} or ${items[items.length - 1]}`;

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const formOf = (p) => ({
  date: p.date || '',
  windowStart: p.windowStart || '',
  windowEnd: p.windowEnd || '',
  slotMinutes: String(p.slotMinutes || ''),
});
const ASSIGNMENT_KEYS = ['startTime', 'interviewerId', 'roomId'];
const MAX_CHECKED_ROWS = 200; // the limit of a check or a save (06-schedule.md)

/**
 * What the answer lists nothing of although a schedule always has it: an unconfirmed schedule
 * without rows always has the blocker NO_SHORTLISTED_APPLICATIONS, a confirmed schedule always
 * has rows, and the setup always lists rooms and interviewers. An answer that lists none of them
 * (the mock's empty mode) is shown as empty, and nothing is changed on the strength of it.
 * `slots` is not among them: it is legitimately empty when no slot of the duration fits the
 * availability windows (06-schedule.md).
 */
function missingParts(schedule, setup) {
  const missing = [];
  const rows = schedule.rows || [];
  const blockers = schedule.blockers || [];
  if (
    schedule.state !== 'confirmed' &&
    rows.length === 0 &&
    !blockers.some((b) => b.code === 'NO_SHORTLISTED_APPLICATIONS')
  ) {
    missing.push('no row for a shortlisted application and no blocker');
  }
  if (schedule.state === 'confirmed' && rows.length === 0)
    missing.push('no interview of the confirmed schedule');
  if ((setup.rooms || []).length === 0 || (setup.interviewers || []).length === 0)
    missing.push('no rooms or interviewers of the interview setup');
  return missing;
}

/** Field messages of a check or a save, sorted onto the rows they belong to. */
function rowMessages(error, rows) {
  const lines = [];
  for (const [path, message] of Object.entries(fieldErrorsFrom(error))) {
    const at = rowFieldOf(path);
    const row = at ? rows[at.index] : null;
    lines.push(
      row
        ? `${row.applicationId}, ${(FIELD_NAMES[at.key] || at.key).toLowerCase()}: ${message}`
        : message,
    );
  }
  return lines;
}

/**
 * The schedule screen once everything is loaded. Four things are kept apart:
 *  - `stored`: the schedule as the server stores it (the last load, generation, save or confirmation);
 *  - `pending`: the changes made since the last save, one per application, each all three values or all null;
 *  - `checked`: the server's answer to POST /api/schedule/draft/check for exactly those changes:
 *    the draft as it would be after saving them, which is what the list shows while there are any;
 *  - the editor's own values, which become a pending change only once a check accepts them.
 * None of it is written to browser storage. Leaving the screen asks first while changes are unsaved.
 */
export function ScheduleWorkspace({ header, initial, onReload }) {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const focusOn = useFocusRequest(rootRef);
  const { campaign, stats } = initial;
  const windows = windowsById(campaign);
  // The slot durations with which every window holds a slot of its own: the publication rule
  // makes sure that there is at least one (02-campaign.md).
  const fitting = durationsForEveryWindow(campaign.availabilityWindows || [], SLOT_MINUTES);

  const [stored, setStored] = useState(initial.schedule);
  const [setup, setSetup] = useState(initial.setup);
  const [setupProblem, setSetupProblem] = useState(null);
  const [pending, setPending] = useState(() => new Map());
  const [checked, setChecked] = useState(null);
  const [editor, setEditor] = useState(null); // { applicationId, mode, values, errors, failure }
  const [form, setForm] = useState(() => formOf(initial.schedule.parameters));
  const [formErrors, setFormErrors] = useState({});
  const [busy, setBusy] = useState(null); // 'generate' | 'check' | 'save' | 'confirm': one change at a time
  const busyRef = useRef(false);
  const basis = useRef(0); // grows whenever the stored draft or the pending changes are replaced
  const checkRequest = useRef(null);
  const [dialog, setDialog] = useState(null); // 'generate' | 'discard' | 'reload' | 'confirm' | { leave }
  const [generateResult, setGenerateResult] = useState(null);
  const [changeResult, setChangeResult] = useState(null);
  const [saveResult, setSaveResult] = useState(null);
  const [confirmResult, setConfirmResult] = useState(null);
  const [exportResult, setExportResult] = useState(null);
  const [exporting, setExporting] = useState(false);
  const exportBusy = useRef(false);
  // Set for good once the server answers SCHEDULE_CONFIRMED to any change: the schedule is then
  // known to be read-only, whatever this screen loaded before and whatever message is shown now.
  const [confirmedElsewhere, setConfirmedElsewhere] = useState(false);
  const noteRefusal = (error) => {
    if (error && error.code === 'SCHEDULE_CONFIRMED') setConfirmedElsewhere(true);
  };

  useEffect(() => () => checkRequest.current && checkRequest.current.abort(), []);

  const unsaved = pending.size;
  const shown = unsaved > 0 && checked ? checked : stored; // the checked draft while changes are unsaved
  const rows = shown.rows || [];
  const blockers = shown.blockers || [];
  const counts = countRows(rows);
  const p = stored.parameters;
  const isConfirmed = stored.state === 'confirmed';
  const missing = missingParts(stored, setup);
  const complete = missing.length === 0;
  const editable = stored.state === 'draft' && complete && !confirmedElsewhere;
  const noneShortlisted =
    rows.length === 0 && blockers.some((b) => b.code === 'NO_SHORTLISTED_APPLICATIONS');
  const received = (stats || []).find((s) => s.key === 'applications');

  const leave = useCallback((to) => setDialog({ leave: to }), []);
  useLeaveGuard(unsaved > 0 && !isConfirmed && !confirmedElsewhere, leave);

  function begin(action) {
    if (busyRef.current) return false;
    busyRef.current = true;
    setBusy(action);
    return true;
  }
  function end() {
    busyRef.current = false;
    setBusy(null);
  }
  /** A new stored schedule from the server: everything that was derived from the old one goes. */
  function replaceStored(answer) {
    basis.current += 1;
    setStored(answer);
    setPending(new Map());
    setChecked(null);
    setEditor(null);
  }

  // ---------------------------------------------------------------- Generate Draft (C8)
  function changeForm(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setFormErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }
  function requestGenerate() {
    if (busyRef.current) return;
    const errors = validateGeneration(form, {
      interviewDate: campaign.interviewDate || stored.parameters.date,
      windows: campaign.availabilityWindows || [],
    });
    setFormErrors(errors);
    setGenerateResult(null);
    if (Object.keys(errors).length) {
      focusOn('invalid');
      return;
    }
    // Generating replaces the whole draft, assignments made by hand included: ask first.
    if (stored.state === 'draft' || unsaved > 0) setDialog('generate');
    else generate();
  }
  async function refreshSetup() {
    try {
      setSetup(await getInterviewSetup());
      setSetupProblem(null);
    } catch (error) {
      setSetupProblem(error);
    }
  }
  async function generate() {
    if (!begin('generate')) return;
    const sent = {
      date: form.date,
      windowStart: form.windowStart,
      windowEnd: form.windowEnd,
      slotMinutes: Number(form.slotMinutes),
    };
    try {
      const answer = await generateSchedule(sent);
      replaceStored(answer);
      setForm(formOf(answer.parameters));
      setFormErrors({});
      setChangeResult(null);
      setSaveResult(null);
      setConfirmResult(null);
      setGenerateResult({
        answer,
        durationChanged: stored.parameters.slotMinutes !== answer.parameters.slotMinutes,
      });
      focusOn({ id: 'generate-message' });
      refreshSetup(); // the slot duration of the setup is the one just generated with
    } catch (error) {
      noteRefusal(error);
      const fields = fieldErrorsFrom(error);
      setFormErrors(fields);
      setGenerateResult({ error });
      if (Object.keys(fields).length) focusOn('invalid');
      else focusOn({ id: 'generate-message' });
    } finally {
      end();
      setDialog(null);
    }
  }

  // ---------------------------------------------------------------- Edit, Resolve, + Assign Slot
  function openEditor(applicationId) {
    const row = rows.find((r) => r.applicationId === applicationId);
    if (!row || !editable || busyRef.current) return;
    const value = pending.get(applicationId) || assignmentOf(row);
    const mode =
      row.status === 'conflict' ? 'resolve' : row.status === 'unassigned' ? 'assign' : 'edit';
    setEditor({
      applicationId,
      mode,
      values: {
        startTime: value.startTime || '',
        interviewerId: value.interviewerId || '',
        roomId: value.roomId || '',
      },
      errors: {},
      failure: null,
    });
    focusOn({ id: 'editor-title' });
  }
  function closeEditor() {
    const id = editor ? editor.applicationId : null;
    setEditor(null);
    if (id) focusOn({ id: `row-action-${id}`, orId: 'rows-title' });
  }
  function changeEditor(key, value) {
    setEditor((current) => {
      if (!current) return current;
      const errors = { ...current.errors };
      delete errors[key];
      return { ...current, values: { ...current.values, [key]: value }, errors };
    });
  }

  /**
   * Sends every unsaved change, this one included, to POST /api/schedule/draft/check. Only an
   * accepted check changes what is pending and what the list shows; a refused one leaves both
   * as they were and keeps the editor's values with the server's messages beside them.
   */
  async function applyChange(change) {
    if (!editable) return;
    const candidate = new Map(pending);
    candidate.set(change.applicationId, change);
    if (candidate.size > MAX_CHECKED_ROWS) {
      const error = {
        message: `At most ${MAX_CHECKED_ROWS} changes can be checked together. Save Changes first, then go on.`,
        details: [],
      };
      setEditor((current) =>
        current
          ? {
              ...current,
              errors: {},
              failure: { error, others: [], removing: change.startTime === null },
            }
          : current,
      );
      focusOn({ id: 'editor-message' });
      return;
    }
    if (!begin('check')) return;
    const sent = [...candidate.values()];
    const mine = basis.current;
    const controller = new AbortController();
    checkRequest.current = controller;
    setChangeResult(null);
    setSaveResult(null);
    try {
      const answer = await checkScheduleDraft(sent, { signal: controller.signal });
      if (mine !== basis.current) return; // the draft was replaced meanwhile: this answer is about an older one
      setPending(candidate);
      setChecked(answer);
      setEditor((current) =>
        current && current.applicationId === change.applicationId ? null : current,
      );
      const row = (answer.rows || []).find((r) => r.applicationId === change.applicationId);
      setChangeResult({
        applicationId: change.applicationId,
        row,
        removed: change.startTime === null,
        unsaved: candidate.size,
      });
      focusOn({ id: 'changes-message' });
    } catch (error) {
      if (isAborted(error) || mine !== basis.current) return;
      noteRefusal(error);
      const index = sent.findIndex((r) => r.applicationId === change.applicationId);
      const errors = {};
      const others = [];
      for (const [path, message] of Object.entries(fieldErrorsFrom(error))) {
        const at = rowFieldOf(path);
        if (at && at.index === index && ASSIGNMENT_KEYS.includes(at.key)) errors[at.key] = message;
        else if (at && sent[at.index])
          others.push(
            `${sent[at.index].applicationId}, ${(FIELD_NAMES[at.key] || at.key).toLowerCase()}: ${message}`,
          );
        else others.push(message);
      }
      setEditor((current) =>
        current && current.applicationId === change.applicationId
          ? {
              ...current,
              values: {
                startTime: change.startTime || '',
                interviewerId: change.interviewerId || '',
                roomId: change.roomId || '',
              },
              errors,
              failure: { error, others, removing: change.startTime === null },
            }
          : current,
      );
      if (Object.keys(errors).length) focusOn('invalid');
      else focusOn({ id: 'editor-message' });
    } finally {
      checkRequest.current = null;
      end();
    }
  }

  // ---------------------------------------------------------------- Save Changes and Discard
  async function save() {
    if (unsaved === 0 || !editable || !begin('save')) return;
    const sent = [...pending.values()];
    setSaveResult(null);
    setChangeResult(null);
    try {
      const answer = await saveScheduleDraft(sent);
      replaceStored(answer);
      setSaveResult({ answer, count: sent.length });
    } catch (error) {
      noteRefusal(error);
      setSaveResult({ error, lines: rowMessages(error, sent) });
    } finally {
      end();
      focusOn({ id: 'save-message' });
    }
  }
  function discard() {
    basis.current += 1;
    setPending(new Map());
    setChecked(null);
    setEditor(null);
    setDialog(null);
    setSaveResult(null);
    setChangeResult({ discarded: true });
    focusOn({ id: 'changes-message' });
  }
  function requestReload() {
    if (unsaved > 0 && !isConfirmed) setDialog('reload');
    else onReload();
  }

  // ---------------------------------------------------------------- Approve & Confirm Schedule (C9)
  async function confirm() {
    if (unsaved > 0 || !begin('confirm')) return; // unsaved changes are never part of a confirmation
    setConfirmResult(null);
    try {
      const answer = await confirmSchedule();
      replaceStored(answer);
      setGenerateResult(null);
      setChangeResult(null);
      setSaveResult(null);
      setConfirmResult({ answer });
      focusOn({ id: 'confirm-message' });
    } catch (error) {
      noteRefusal(error);
      setConfirmResult({ error });
      focusOn({ id: 'confirm-message' });
    } finally {
      end();
      setDialog(null);
    }
  }

  // ---------------------------------------------------------------- Export CSV
  async function exportCsv() {
    if (exportBusy.current) return;
    exportBusy.current = true;
    setExporting(true);
    setExportResult(null);
    const unsavedThen = unsaved;
    try {
      const file = await exportSchedule();
      const fileName = file.fileName || 'clubflow-schedule.csv';
      const lines = (await file.blob.text()).split(/\r\n|\n/).filter((line) => line.trim() !== '');
      saveBlob(file.blob, fileName);
      setExportResult({ fileName, rows: Math.max(lines.length - 1, 0), unsavedThen });
    } catch (error) {
      setExportResult({ error });
    } finally {
      exportBusy.current = false;
      setExporting(false);
      focusOn({ id: 'export-message' });
    }
  }

  const stateInfo = SCHEDULE_STATES[stored.state] || {
    label: stored.state,
    tone: 'neutral',
    text: '',
  };
  const confirmedNow = isConfirmed && stored.confirmedAt;
  const editorRow = editor ? rows.find((r) => r.applicationId === editor.applicationId) : null;

  // Why Approve & Confirm Schedule cannot be pressed now, if it cannot.
  let confirmBlockedBy = null;
  if (confirmedElsewhere)
    confirmBlockedBy =
      'The server says the schedule is already confirmed. Load the confirmed schedule to see it.';
  else if (!complete) confirmBlockedBy = 'The answer lists nothing to confirm (see above).';
  else if (stored.state === 'none') confirmBlockedBy = 'No draft has been generated yet.';
  else if (unsaved > 0)
    confirmBlockedBy = `Save Changes first: confirmation uses the saved draft, and ${plural(unsaved, 'change is', 'changes are')} not saved.`;
  else if (blockers.length > 0)
    confirmBlockedBy = `${plural(blockers.length, 'blocker stops', 'blockers stop')} confirmation; each is listed under “Before confirming” with where to clear it.`;
  else if (rows.length === 0) confirmBlockedBy = 'There is no interview to confirm.';
  else if (busy) confirmBlockedBy = 'Wait until the current request has finished.';

  return (
    <div className="page-stack" ref={rootRef}>
      {header}

      {!complete ? (
        <EmptyState title="Nothing to schedule in this answer">
          <p>
            The server&apos;s answer lists {missing.join(', and ')}. With nothing listed, the counts
            below are 0, and generating, editing, saving and confirming are switched off, so that
            nothing is changed on the strength of an empty answer.
          </p>
          <div className="button-row">
            <button type="button" className="btn btn-secondary" onClick={onReload}>
              Load the schedule again
            </button>
          </div>
        </EmptyState>
      ) : null}
      {complete && !isConfirmed && p.date && (stored.slots || []).length === 0 ? (
        <Alert
          tone="info"
          title={`No interview slot of ${p.slotMinutes} minutes fits the availability windows`}
        >
          <p>
            Slots are counted from the start of the earliest availability window in steps of the
            slot duration, and none of {p.slotMinutes} minutes lies inside the windows of the
            campaign, so no interview can be placed with it. Choose a shorter slot duration below
            and generate the draft again
            {fitting.length > 0
              ? `: every window holds a slot of its own with ${listOf(fitting.map(String))} minutes.`
              : '.'}
          </p>
        </Alert>
      ) : null}
      {confirmedElsewhere ? (
        <Alert tone="warning" title="The schedule was confirmed in the meantime">
          <p>
            Another session confirmed the interview schedule, so it is read-only now: nothing can be
            generated, edited, saved or confirmed here. What this screen shows is the draft it
            loaded earlier, not the confirmed schedule.
            {unsaved > 0
              ? ` Your ${plural(unsaved, 'unsaved change is', 'unsaved changes are')} still shown for reference; ${unsaved === 1 ? 'it was' : 'they were'} not saved and cannot be.`
              : ''}
          </p>
          <div className="button-row">
            <button type="button" className="btn btn-primary" onClick={onReload}>
              Load the confirmed schedule
            </button>
          </div>
        </Alert>
      ) : null}

      <GenerateCard
        stored={stored}
        form={form}
        errors={formErrors}
        onChange={changeForm}
        onGenerate={requestGenerate}
        busy={busy}
        disabledReason={
          confirmedElsewhere
            ? 'The schedule was confirmed in another session, so it cannot be generated again.'
            : !complete
              ? 'Generation is switched off: the answer lists nothing to schedule (see above).'
              : noneShortlisted
                ? 'No application is shortlisted, so there is nothing to schedule.'
                : null
        }
        result={generateResult}
        interviewDate={campaign.interviewDate || p.date}
        setupProblem={setupProblem}
        onRetrySetup={refreshSetup}
      />

      <section className="card" aria-labelledby="status-title">
        <h2 id="status-title">Schedule status</h2>
        <div className="badge-row" id="schedule-state" tabIndex={-1}>
          <Badge tone={stateInfo.tone}>{stateInfo.label}</Badge>
          {confirmedElsewhere ? (
            <Badge tone="warning">Confirmed elsewhere: this view is out of date</Badge>
          ) : null}
          {unsaved > 0 ? (
            <Badge tone="warning">{plural(unsaved, 'unsaved change', 'unsaved changes')}</Badge>
          ) : null}
          {isConfirmed ? (
            <strong className="confirmed-mark">
              Confirmed {confirmedNow ? formatInstant(stored.confirmedAt) : ''}
            </strong>
          ) : null}
        </div>
        <p className="muted">{stateInfo.text}</p>
        <dl className="facts">
          <div>
            <dt>Interview date</dt>
            <dd>{p.date ? <time dateTime={p.date}>{formatDate(p.date)}</time> : 'Not set'}</dd>
          </div>
          <div>
            <dt>{stored.state === 'none' ? 'Time window (default)' : 'Generated for'}</dt>
            <dd>{p.windowStart && p.windowEnd ? `${p.windowStart}–${p.windowEnd}` : 'Not set'}</dd>
          </div>
          <div>
            <dt>Slot duration</dt>
            <dd>{p.slotMinutes} minutes</dd>
          </div>
          <div>
            <dt>Generated</dt>
            <dd>
              {stored.generatedAt ? (
                <time dateTime={stored.generatedAt}>{formatInstant(stored.generatedAt)}</time>
              ) : (
                'Never'
              )}
            </dd>
          </div>
          <div>
            <dt>Last saved</dt>
            <dd>
              {stored.savedAt ? (
                <time dateTime={stored.savedAt}>{formatInstant(stored.savedAt)}</time>
              ) : (
                'Never'
              )}
            </dd>
          </div>
          <div>
            <dt>Confirmed</dt>
            <dd>
              {stored.confirmedAt ? (
                <time dateTime={stored.confirmedAt}>{formatInstant(stored.confirmedAt)}</time>
              ) : (
                'Not confirmed'
              )}
            </dd>
          </div>
        </dl>

        <h3 id="counts-title">
          Interviews by status{unsaved > 0 ? ' (after your unsaved changes)' : ''}
        </h3>
        <dl className="stats schedule-stats">
          <div className="stat">
            <dt>Shortlisted</dt>
            <dd className="stat-value" data-stat="total">
              {counts.total}
            </dd>
            <dd className="stat-note">One row each</dd>
          </div>
          {Object.entries(ROW_STATUSES).map(([key, info]) => (
            <div className="stat" key={key}>
              <dt>{info.label}</dt>
              <dd className="stat-value" data-stat={key}>
                {counts[key]}
              </dd>
              <dd className="stat-note">{info.note}</dd>
            </div>
          ))}
        </dl>
        <p className="muted" id="counts-sum">
          {counts.proposed} proposed + {counts.unassigned} unassigned + {counts.conflict} conflict +{' '}
          {counts.confirmed} confirmed
          {counts.other ? ` + ${counts.other} with another status` : ''} ={' '}
          {plural(counts.total, 'shortlisted application', 'shortlisted applications')}.
        </p>
      </section>

      {!isConfirmed ? (
        <section className="card" aria-labelledby="blockers-title">
          <h2 id="blockers-title">Before confirming</h2>
          {!complete ? (
            <p className="muted">
              The answer lists no blockers, so nothing here says what would stop confirmation.
            </p>
          ) : blockers.length === 0 ? (
            <p>
              {unsaved > 0
                ? 'Nothing would block confirmation after your unsaved changes. Save Changes first.'
                : 'Nothing blocks confirmation.'}
            </p>
          ) : (
            <>
              <p className="muted">
                {unsaved > 0
                  ? 'What would still stop confirmation after your unsaved changes, as the server checked them. '
                  : 'What stops confirmation now, as the server worked it out. '}
                Nothing is fixed for you: each is cleared where it belongs.
              </p>
              <BlockerList blockers={blockers} editable={editable} onOpen={openEditor} />
            </>
          )}
        </section>
      ) : null}

      <ScheduleRows
        rows={rows}
        windows={windows}
        pending={pending}
        editable={editable}
        busy={busy !== null}
        stateNone={stored.state === 'none'}
        isConfirmed={isConfirmed}
        unsaved={unsaved}
        savedAt={stored.savedAt}
        complete={complete}
        noneShortlisted={noneShortlisted}
        received={received ? received.count : null}
        onOpen={openEditor}
        changeResult={changeResult}
      />

      {editor && editorRow ? (
        <AssignmentEditor
          key={editor.applicationId}
          editor={editor}
          row={editorRow}
          slots={shown.slots || []}
          setup={setup}
          windows={windows}
          generationWindow={p}
          busy={busy}
          locked={confirmedElsewhere}
          onChange={changeEditor}
          onApply={(values) => applyChange({ applicationId: editor.applicationId, ...values })}
          onRemove={() =>
            applyChange({
              applicationId: editor.applicationId,
              startTime: null,
              interviewerId: null,
              roomId: null,
            })
          }
          onCancel={closeEditor}
        />
      ) : null}

      <section className="card" aria-labelledby="actions-title">
        <h2 id="actions-title">
          {isConfirmed ? 'The confirmed schedule' : 'Save, export and confirm'}
        </h2>

        {!isConfirmed ? (
          <div className="action-group">
            <h3>Save Changes</h3>
            <p className="muted">
              {unsaved > 0
                ? `${plural(unsaved, 'change has', 'changes have')} been checked but not saved. Save Changes stores ${unsaved === 1 ? 'it' : 'them all'} in the draft, conflicts and unassigned interviews included; it does not confirm anything.`
                : 'There are no unsaved changes. Edits are checked one by one and saved together with Save Changes; nothing is saved by itself.'}
            </p>
            <div className="button-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={save}
                disabled={unsaved === 0 || !editable || busy !== null}
              >
                {busy === 'save' ? 'Saving…' : 'Save Changes'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setDialog('discard')}
                disabled={unsaved === 0 || busy !== null || confirmedElsewhere}
              >
                Discard unsaved changes
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={requestReload}
                disabled={busy !== null}
              >
                Load the latest schedule
              </button>
            </div>
            {saveResult ? (
              <div data-message tabIndex={-1} className="message-region" id="save-message">
                {saveResult.error ? (
                  <ApiErrorAlert
                    title="The changes were not saved"
                    error={saveResult.error}
                    more={saveResult.lines}
                  >
                    <p>
                      Your {plural(unsaved, 'change is', 'changes are')} still here, not saved. The
                      saved draft did not change.
                    </p>
                  </ApiErrorAlert>
                ) : (
                  <Alert tone="success" title="Changes saved">
                    <p>
                      {plural(saveResult.count, 'change was', 'changes were')} saved at{' '}
                      {formatInstant(saveResult.answer.savedAt)}. The draft has{' '}
                      {countRows(saveResult.answer.rows || []).proposed} proposed,{' '}
                      {countRows(saveResult.answer.rows || []).unassigned} unassigned and{' '}
                      {countRows(saveResult.answer.rows || []).conflict} conflicting{' '}
                      {countRows(saveResult.answer.rows || []).conflict === 1
                        ? 'interview'
                        : 'interviews'}
                      .
                      {(saveResult.answer.blockers || []).length
                        ? ' Conflicts, unassigned interviews and the other blockers still stop confirmation.'
                        : ''}
                    </p>
                  </Alert>
                )}
              </div>
            ) : (
              <div data-message tabIndex={-1} className="message-region" id="save-message" />
            )}
          </div>
        ) : null}

        <div className="action-group">
          <h3>Export CSV</h3>
          <p className="muted" id="export-note">
            The server writes the file from the {isConfirmed ? 'confirmed' : 'saved'} schedule: one
            line per shortlisted application, with empty time, interviewer and room for an
            unassigned one.
            {unsaved > 0
              ? ` Your ${plural(unsaved, 'unsaved change is', 'unsaved changes are')} not in it until saved.`
              : ''}
          </p>
          <div className="button-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={exportCsv}
              disabled={exporting}
              aria-describedby="export-note"
            >
              {exporting ? 'Exporting…' : 'Export CSV'}
            </button>
          </div>
          <div data-message tabIndex={-1} className="message-region" id="export-message">
            {exportResult && exportResult.error ? (
              <ApiErrorAlert title="The export failed" error={exportResult.error}>
                <p>Nothing was downloaded. Export CSV tries again.</p>
              </ApiErrorAlert>
            ) : null}
            {exportResult && !exportResult.error ? (
              <Alert tone="success" title="Export downloaded">
                <p>
                  {exportResult.fileName}, with {plural(exportResult.rows, 'row', 'rows')} of the{' '}
                  {isConfirmed ? 'confirmed' : 'saved'} schedule.
                  {exportResult.unsavedThen
                    ? ` ${plural(exportResult.unsavedThen, 'unsaved change was', 'unsaved changes were')} not part of it.`
                    : ''}
                </p>
              </Alert>
            ) : null}
          </div>
        </div>

        {isConfirmed ? (
          <div className="action-group">
            <h3>Next step</h3>
            <p className="muted">
              Interviewers now see their interviews and can open the CVs of those applications;
              applicants see the date, time, interviewer and room of each of their interviews. Final
              decisions are recorded under Results.
            </p>
            <p>
              <Link className="btn btn-primary" to="/executive/results">
                Continue to Final Results
              </Link>
            </p>
          </div>
        ) : (
          <div className="action-group">
            <h3>Approve &amp; Confirm Schedule</h3>
            <dl className="facts">
              <div>
                <dt>Applications to interview</dt>
                <dd>{counts.total}</dd>
              </div>
              <div>
                <dt>Interview date</dt>
                <dd>{p.date ? formatDate(p.date) : 'Not set'}</dd>
              </div>
              <div>
                <dt>Slot duration</dt>
                <dd>{p.slotMinutes} minutes</dd>
              </div>
              <div>
                <dt>Proposed</dt>
                <dd>
                  {counts.proposed} of {counts.total}
                </dd>
              </div>
            </dl>
            <p className="muted" id="confirm-note">
              {confirmBlockedBy ||
                'Every shortlisted application has an interview and nothing blocks confirmation. Confirming makes the schedule official and read-only.'}
            </p>
            <div className="button-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setDialog('confirm')}
                disabled={confirmBlockedBy !== null}
                aria-describedby="confirm-note"
              >
                {busy === 'confirm' ? 'Confirming…' : 'Approve & Confirm Schedule'}
              </button>
            </div>
          </div>
        )}
        <div data-message tabIndex={-1} className="message-region" id="confirm-message">
          {confirmResult &&
          confirmResult.error &&
          confirmResult.error.code === 'CONFIRMATION_BLOCKED' ? (
            <Alert tone="danger" title="The schedule was not confirmed: something blocks it now">
              <p>{confirmResult.error.message}</p>
              <p>
                The server checked again and found what this screen did not show yet. Nothing was
                confirmed or changed.
              </p>
              <BlockerList
                blockers={confirmResult.error.details || []}
                editable={false}
                onOpen={openEditor}
              />
              <div className="button-row">
                <button type="button" className="btn btn-secondary" onClick={onReload}>
                  Load the latest schedule
                </button>
              </div>
            </Alert>
          ) : null}
          {confirmResult &&
          confirmResult.error &&
          confirmResult.error.code !== 'CONFIRMATION_BLOCKED' ? (
            <ApiErrorAlert title="The schedule was not confirmed" error={confirmResult.error}>
              <p>Nothing was confirmed.</p>
              <div className="button-row">
                <button type="button" className="btn btn-secondary" onClick={onReload}>
                  Load the latest schedule
                </button>
              </div>
            </ApiErrorAlert>
          ) : null}
          {confirmResult && confirmResult.answer ? (
            <Alert tone="success" title="Schedule confirmed">
              <p>
                Confirmed at {formatInstant(confirmResult.answer.confirmedAt)}:{' '}
                {plural((confirmResult.answer.rows || []).length, 'interview', 'interviews')} on{' '}
                {formatDate(confirmResult.answer.parameters.date)}. The campaign, the interview
                setup, CV screening and the schedule are read-only from now on.
              </p>
            </Alert>
          ) : null}
        </div>
      </section>

      <ConfirmDialog
        open={dialog === 'generate'}
        title="Generate a new draft?"
        confirmLabel={busy === 'generate' ? 'Generating…' : 'Generate Draft'}
        busy={busy !== null}
        onConfirm={generate}
        onCancel={() => setDialog(null)}
      >
        <p>
          The whole draft is replaced. First-Fit places every shortlisted application again for{' '}
          {form.windowStart}–{form.windowEnd} in slots of {form.slotMinutes} minutes; interviews
          assigned by hand, also outside the time window, are not kept.
        </p>
        {unsaved > 0 ? (
          <p>Your {plural(unsaved, 'unsaved change is', 'unsaved changes are')} discarded.</p>
        ) : null}
        {Number(form.slotMinutes) !== p.slotMinutes ? (
          <p>
            The slot duration of the campaign becomes {form.slotMinutes} minutes; Interview setup
            shows the same value afterwards.
          </p>
        ) : null}
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === 'discard'}
        title={`Discard ${plural(unsaved, 'unsaved change', 'unsaved changes')}?`}
        confirmLabel="Discard unsaved changes"
        onConfirm={discard}
        onCancel={() => setDialog(null)}
      >
        <p>
          The list goes back to the saved draft
          {stored.savedAt ? `, as saved at ${formatInstant(stored.savedAt)}` : ''}. Nothing is sent
          to the server.
        </p>
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === 'reload'}
        title="Load the latest schedule?"
        confirmLabel="Load and discard my changes"
        onConfirm={() => {
          setDialog(null);
          onReload();
        }}
        onCancel={() => setDialog(null)}
      >
        <p>
          The schedule is read again from the server. Your{' '}
          {plural(unsaved, 'unsaved change is', 'unsaved changes are')} discarded.
        </p>
      </ConfirmDialog>
      <ConfirmDialog
        open={Boolean(dialog && dialog.leave)}
        title="Leave Interview Scheduling?"
        confirmLabel="Leave without saving"
        cancelLabel="Stay here"
        onConfirm={() => {
          const to = dialog.leave;
          setDialog(null);
          navigate(to);
        }}
        onCancel={() => setDialog(null)}
      >
        <p>
          {plural(unsaved, 'change has', 'changes have')} been checked but not saved. Leaving this
          screen discards {unsaved === 1 ? 'it' : 'them'}.
        </p>
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === 'confirm'}
        title="Approve & Confirm Schedule?"
        confirmLabel={busy === 'confirm' ? 'Confirming…' : 'Approve & Confirm Schedule'}
        busy={busy !== null}
        onConfirm={confirm}
        onCancel={() => setDialog(null)}
      >
        <p>
          {plural(counts.total, 'interview', 'interviews')} on{' '}
          {p.date ? formatDate(p.date) : 'the interview date'}, in slots of {p.slotMinutes} minutes:{' '}
          {counts.proposed} proposed, no conflict, none unassigned.
        </p>
        <p>
          Applicants then see the date, time, interviewer and room of each of their interviews, and
          interviewers see theirs. The campaign, the interview setup, CV screening and the schedule
          become read-only. A confirmed schedule cannot be changed or confirmed again.
        </p>
      </ConfirmDialog>
    </div>
  );
}
