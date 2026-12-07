import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  closeApplications,
  getCampaign,
  publishCampaign,
  saveCampaignDraft,
} from '../../api/campaign.js';
import { Alert } from '../../components/Alert.jsx';
import { ApiErrorAlert } from '../../components/ApiErrorAlert.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { EmptyState } from '../../components/DataStates.jsx';
import { Field } from '../../components/Field.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { useFocusRequest } from '../../hooks/useFocusRequest.js';
import {
  MIN_WINDOWS,
  applicationCounts,
  configurationFrom,
  configurationOf,
  emptyPosition,
  emptyWindow,
  formFrom,
  sameConfiguration,
  startingConfiguration,
  validate,
} from '../../utils/campaignForm.js';
import { formatDate, formatInstant, vietnamDateOf } from '../../utils/dates.js';
import {
  fieldErrorsFrom,
  fieldId,
  fieldPath,
  pinErrors,
  pinnedPath,
} from '../../utils/fieldErrors.js';
import { CampaignPreview } from './CampaignPreview.jsx';
import { CampaignStatus } from './CampaignStatus.jsx';
import { PositionRows } from './PositionRows.jsx';
import { WindowRows } from './WindowRows.jsx';

const NEW_ROW = { positions: emptyPosition, availabilityWindows: emptyWindow };
const FIRST_FIELD = { positions: 'department', availabilityWindows: 'startTime' };
const ROW_FIELDS = {
  positions: ['department', 'title', 'quota', 'description', 'requirements'],
  availabilityWindows: ['startTime', 'endTime'],
};
const PLAIN_FIELDS = [
  'name',
  'club',
  'description',
  'instructions',
  'opensOn',
  'closesOn',
  'interviewDate',
];
const FAILED = {
  draft: 'The draft was not saved',
  publish: 'The campaign was not published',
  close: 'Applications were not closed',
  discard: 'The unpublished changes were not discarded',
};
const RECEIVED = 'Locked: the campaign has received applications.';

/**
 * The campaign form with its actions. `copy` is the working copy as the API last sent it and
 * `published` the configuration that is public (null while nothing is published); both are only
 * replaced by an answer of the API. `form` holds what is in the inputs, which the server does
 * not know until Save as Draft or Publish Campaign sends it.
 */
export function CampaignEditor({ copy, published, previewing, onPreview, onServerData, onReload }) {
  const rootRef = useRef(null);
  const focusOn = useFocusRequest(rootRef);
  const start = useMemo(() => startingConfiguration(copy, published), [copy, published]);
  const [form, setForm] = useState(() => formFrom(start, applicationCounts(copy)));
  const [attempted, setAttempted] = useState(null); // 'draft' | 'publish': the rules the form is checked by
  const [apiErrors, setApiErrors] = useState({}); // field messages of the API, under pinned paths
  const [failure, setFailure] = useState(null); // { action, error, hadFields }: a request the API refused
  const [notice, setNotice] = useState(null); // how the last action ended
  const [pending, setPending] = useState(null); // the request that is out: one at a time
  const [dialog, setDialog] = useState(null); // 'close' | 'discard-edits' | 'discard-saved'

  const busy = pending !== null;
  const locks = copy.locks;
  // A published campaign always has a position and three windows, a campaign with applications
  // keeps the positions that have them, and locked windows cannot have been removed. An answer
  // that says otherwise is not the whole campaign, and sending it back would overwrite the rest.
  const incomplete =
    Boolean(published) &&
    (published.positions.length === 0 ||
      published.availabilityWindows.length < MIN_WINDOWS ||
      (locks.opensOn && copy.positions.length === 0) ||
      (locks.availabilityWindows && copy.availabilityWindows.length === 0));
  const readOnly = locks.all || incomplete;
  const dirty = !sameConfiguration(configurationFrom(form), start);
  const supersededClosing =
    locks.closesOn && published && copy.closesOn !== published.closesOn ? copy.closesOn : null;

  // The server's current date, for "the closing date is not before today": from the working copy,
  // or from the published campaign. Without it that one rule is left to the API.
  const rules = {
    today: vietnamDateOf(copy.serverTime || (published ? published.serverTime : null)),
    closesOnLocked: Boolean(locks.closesOn),
  };
  const localErrors = attempted ? validate(form, attempted, rules) : {};
  const keyOf = (listPath, index) =>
    ROW_FIELDS[listPath] && form[listPath][index] ? form[listPath][index].key : undefined;
  const errorAt = (path) => localErrors[path] || apiErrors[pinnedPath(path, keyOf)];
  const localCount = Object.keys(localErrors).length;

  // messages of the API whose field has no input on the form are shown with the failure
  const placed = new Set([...PLAIN_FIELDS, 'positions', 'availabilityWindows']);
  for (const list of Object.keys(ROW_FIELDS)) {
    for (const row of form[list])
      for (const field of ROW_FIELDS[list]) placed.add(`${list}[#${row.key}].${field}`);
  }
  const unplaced = Object.entries(apiErrors)
    .filter(([path]) => !placed.has(path))
    .map(([, message]) => message);
  const showFailure = failure && (!failure.hadFields || Object.keys(apiErrors).length > 0);

  const wasPreviewing = useRef(previewing);
  useEffect(() => {
    if (wasPreviewing.current === previewing) return;
    wasPreviewing.current = previewing;
    if (previewing) {
      window.scrollTo(0, 0);
      focusOn('message');
    } else {
      focusOn({ id: 'preview-button' });
    }
  }, [previewing, focusOn]);

  // ---------------------------------------------------------------- editing

  function forget(...paths) {
    setApiErrors((current) =>
      paths.some((path) => path in current)
        ? Object.fromEntries(Object.entries(current).filter(([path]) => !paths.includes(path)))
        : current,
    );
  }
  function change(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    forget(name);
  }
  const plain = (name) => ({
    name,
    value: form[name],
    onChange: (event) => change(name, event.target.value),
    error: errorAt(name),
  });
  function changeRow(list, key, field, value) {
    setForm((current) => ({
      ...current,
      [list]: current[list].map((row) => (row.key === key ? { ...row, [field]: value } : row)),
    }));
    forget(`${list}[#${key}].${field}`);
  }
  function addRow(list) {
    const index = form[list].length;
    setForm((current) => ({ ...current, [list]: [...current[list], NEW_ROW[list]()] }));
    forget(list);
    focusOn({ id: fieldId(fieldPath(list, index, FIRST_FIELD[list])) });
  }
  function removeRow(list, key) {
    const index = form[list].findIndex((row) => row.key === key);
    const left = form[list].length - 1;
    setForm((current) => ({ ...current, [list]: current[list].filter((row) => row.key !== key) }));
    setApiErrors((current) =>
      Object.fromEntries(
        Object.entries(current).filter(
          ([path]) => path !== list && !path.startsWith(`${list}[#${key}]`),
        ),
      ),
    );
    // the row that moved into its place, or the last row, or the Add button
    focusOn({ id: `${list}-${Math.min(index, left - 1)}-remove`, orId: `${list}-add` });
  }

  // ---------------------------------------------------------------- requests

  /** Puts an answer of the API on the screen: the working copy, what is public, and the form. */
  function accept(answer, nextPublished) {
    onServerData({ copy: answer, published: nextPublished });
    setForm(formFrom(startingConfiguration(answer, nextPublished), applicationCounts(answer)));
    setAttempted(null);
    setApiErrors({});
    setFailure(null);
  }
  function refused(action, error) {
    const fields = pinErrors(fieldErrorsFrom(error), keyOf);
    setApiErrors(fields);
    setFailure({ action, error, hadFields: Object.keys(fields).length > 0 });
    setNotice(null);
    focusOn('invalid');
  }

  /** Save as Draft ('draft') or Publish Campaign ('publish'): one request with the whole form. */
  async function submit(action) {
    if (busy || readOnly) return;
    setNotice(null);
    setFailure(null);
    setApiErrors({});
    setAttempted(action);
    if (Object.keys(validate(form, action, rules)).length > 0) {
      focusOn('invalid'); // nothing is sent; the messages are next to the fields
      return;
    }
    const configuration = configurationFrom(form);
    setPending(action);
    try {
      if (action === 'publish') {
        const answer = await publishCampaign(configuration);
        accept(answer, configurationOf(answer));
      } else {
        accept(await saveCampaignDraft(configuration), published);
      }
      setNotice(action === 'publish' ? 'published' : 'saved');
      focusOn('message');
    } catch (error) {
      refused(action, error);
    } finally {
      setPending(null);
    }
  }

  /** Close Applications: the server sets the closing time; the form has no unsaved edits here. */
  async function closeNow() {
    if (busy) return;
    setNotice(null);
    setPending('close');
    try {
      const answer = await closeApplications();
      // An early closing sets the closing date of both versions to that day and nothing else.
      accept(answer, published ? { ...published, closesOn: answer.closesOn } : published);
      setNotice('closed');
      focusOn('message');
    } catch (error) {
      refused('close', error);
    } finally {
      setPending(null);
      setDialog(null);
    }
  }

  /** Discard what is saved but not published: the published configuration is saved as the draft. */
  async function discardSaved() {
    if (busy) return;
    setNotice(null);
    setPending('discard');
    try {
      const current = configurationOf(await getCampaign());
      if (current.positions.length === 0 || current.availabilityWindows.length < MIN_WINDOWS) {
        throw new Error(
          'The published campaign came back incomplete, so nothing was changed. Try again.',
        );
      }
      accept(await saveCampaignDraft(current), current);
      setNotice('discarded-saved');
      focusOn('message');
    } catch (error) {
      refused('discard', error);
    } finally {
      setPending(null);
      setDialog(null);
    }
  }

  /** Discard the edits of this page only: the form shows the saved working copy again. */
  function discardEdits() {
    setForm(formFrom(start, applicationCounts(copy)));
    setAttempted(null);
    setApiErrors({});
    setFailure(null);
    setNotice('discarded-edits');
    setDialog(null);
    focusOn('message');
  }

  // ---------------------------------------------------------------- screen

  if (previewing) {
    return (
      <div className="page-stack" ref={rootRef}>
        <CampaignPreview form={form} onBack={() => onPreview(false)} />
      </div>
    );
  }

  const canClose = copy.applicationState === 'open' && !readOnly;
  const canDiscardSaved = Boolean(published) && copy.hasUnpublishedChanges && !readOnly;
  return (
    <div className="page-stack" ref={rootRef}>
      <PageHeader eyebrow="Step C3" title="Manage campaign">
        <p className="lead">
          Set up the recruitment campaign, save it as a draft, preview it and publish it.
        </p>
      </PageHeader>

      {notice || showFailure || localCount > 0 ? (
        <div data-message tabIndex={-1} className="message-region">
          {notice === 'saved' ? (
            <Alert tone="success" title="Draft saved">
              <p>Saved at {formatInstant(copy.savedAt)}.</p>
              <p>
                {published
                  ? 'The public campaign has not changed. Publish Campaign makes the saved values public.'
                  : 'Nothing is public yet. Publish Campaign makes the campaign public.'}
              </p>
            </Alert>
          ) : null}
          {notice === 'published' ? (
            <Alert tone="success" title="Campaign published">
              <p>
                Published at {formatInstant(copy.publishedAt)}. The public campaign page now shows
                these values.
              </p>
              <ul className="link-row">
                <li>
                  <Link className="link-standalone" to="/">
                    View the public campaign
                  </Link>
                </li>
                <li>
                  <Link className="link-standalone" to="/executive/interview-setup">
                    Continue to Interview setup
                  </Link>
                </li>
                <li>
                  <Link className="link-standalone" to="/executive/applications">
                    Continue to Application review
                  </Link>
                </li>
              </ul>
            </Alert>
          ) : null}
          {notice === 'closed' ? (
            <Alert tone="success" title="Applications closed">
              <p>
                Closed at {formatInstant(copy.closesAt)}
                {copy.closedEarly ? ', before the planned closing date' : ''}. No more applications
                are accepted.
              </p>
            </Alert>
          ) : null}
          {notice === 'discarded-saved' ? (
            <Alert tone="success" title="Unpublished changes discarded">
              <p>The working copy on the server now equals the public campaign.</p>
            </Alert>
          ) : null}
          {notice === 'discarded-edits' ? (
            <Alert tone="info" title="Unsaved edits discarded">
              <p>The form shows the working copy as it is saved on the server.</p>
            </Alert>
          ) : null}
          {showFailure ? (
            <ApiErrorAlert title={FAILED[failure.action]} error={failure.error} more={unplaced}>
              <p>
                {failure.hadFields ? 'The messages are next to the fields. ' : ''}Your values are
                still in the form.
              </p>
              {failure.error.code === 'SCHEDULE_CONFIRMED' ? (
                <div className="button-row">
                  <button type="button" className="btn btn-secondary" onClick={onReload}>
                    Load the current campaign
                  </button>
                </div>
              ) : null}
            </ApiErrorAlert>
          ) : null}
          {!showFailure && localCount > 0 ? (
            <Alert tone="danger" title={FAILED[attempted]}>
              <p>
                {localCount === 1 ? '1 field needs' : `${localCount} fields need`} attention.
                Nothing was sent, and your values are still in the form.
              </p>
            </Alert>
          ) : null}
        </div>
      ) : null}

      {locks.all ? (
        <Alert tone="info" title="This campaign is read-only">
          <p>
            The interview schedule has been confirmed, so the campaign can be read but no longer
            changed.
          </p>
        </Alert>
      ) : null}
      {incomplete ? (
        <EmptyState title="No positions or availability windows to edit">
          <p>
            The server&apos;s answer lists no positions or no availability windows for this
            published campaign. Saving is switched off, so that the stored campaign is not replaced
            with an empty one.
          </p>
          <div className="button-row">
            <button type="button" className="btn btn-secondary" onClick={onReload}>
              Load again
            </button>
          </div>
        </EmptyState>
      ) : null}

      <CampaignStatus copy={copy} dirty={dirty} />

      <form
        className="page-stack"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit('draft');
        }}
      >
        <fieldset className="form-shell" disabled={busy || readOnly}>
          <section className="card" aria-labelledby="basic-title">
            <h2 id="basic-title">Basic information</h2>
            <div className="field-grid field-grid-2">
              <Field
                label="Campaign name"
                {...plain('name')}
                maxLength={120}
                autoComplete="off"
                hint="3 to 120 characters when published"
              />
              <Field
                label="Club"
                {...plain('club')}
                maxLength={120}
                autoComplete="off"
                hint="2 to 120 characters when published"
              />
            </div>
            <Field
              as="textarea"
              label="Description"
              {...plain('description')}
              maxLength={2000}
              rows={4}
              hint="What the campaign is about, for visitors of the public page"
            />
            <Field
              as="textarea"
              label="Application instructions"
              {...plain('instructions')}
              maxLength={2000}
              rows={4}
              hint="Shown under “How to apply” on the public page"
            />
          </section>

          <section className="card" aria-labelledby="timeline-title">
            <h2 id="timeline-title">Recruitment timeline</h2>
            <p className="muted">
              Applications open at 00:00 of the opening date and close at the end of the closing
              date, Vietnam time (UTC+7). The interview date is later than the closing date.
            </p>
            <div className="field-grid field-grid-3">
              <Field
                label="Opening date"
                type="date"
                {...plain('opensOn')}
                disabled={locks.opensOn}
                hint={locks.opensOn && !locks.all ? RECEIVED : undefined}
              />
              <Field
                label="Closing date"
                type="date"
                {...plain('closesOn')}
                disabled={locks.closesOn}
                hint={
                  locks.all
                    ? undefined
                    : locks.closesOn
                      ? 'Locked: applications are closed. Publishing again does not reopen them.'
                      : copy.applicationState === 'open'
                        ? 'Can be moved while applications are open.'
                        : undefined
                }
              />
              <Field
                label="Interview date"
                type="date"
                {...plain('interviewDate')}
                disabled={locks.interviewDate}
                hint={locks.interviewDate && !locks.all ? RECEIVED : undefined}
              />
            </div>
            {supersededClosing ? (
              <Alert tone="info" title="The closing date in effect is used">
                <p>
                  Applications are closed, so the closing date of the public campaign (
                  {formatDate(published.closesOn)}) is shown and sent. The working copy still held{' '}
                  {formatDate(supersededClosing)}, which can no longer be published. Your other
                  changes are kept.
                </p>
              </Alert>
            ) : null}
          </section>

          <PositionRows
            rows={form.positions}
            errorAt={errorAt}
            readOnly={readOnly}
            onChange={(key, field, value) => changeRow('positions', key, field, value)}
            onAdd={() => addRow('positions')}
            onRemove={(key) => removeRow('positions', key)}
          />
          <WindowRows
            rows={form.availabilityWindows}
            errorAt={errorAt}
            readOnly={readOnly}
            locked={locks.availabilityWindows}
            onChange={(key, field, value) => changeRow('availabilityWindows', key, field, value)}
            onAdd={() => addRow('availabilityWindows')}
            onRemove={(key) => removeRow('availabilityWindows', key)}
          />
        </fieldset>

        <section className="card" aria-labelledby="actions-title">
          <h2 id="actions-title">Publication and management actions</h2>
          {readOnly ? (
            <p className="muted">
              The campaign cannot be changed now. Preview Campaign still shows how its values look
              on the campaign page.
            </p>
          ) : (
            <p className="muted">
              Save as Draft stores the form on the server and may be incomplete; the public page
              does not change. Publish Campaign checks every rule and makes the form public in one
              step.
            </p>
          )}
          <div className="button-row">
            {readOnly ? null : (
              <button type="submit" className="btn btn-secondary" disabled={busy}>
                {pending === 'draft' ? 'Saving…' : 'Save as Draft'}
              </button>
            )}
            <button
              type="button"
              className="btn"
              id="preview-button"
              onClick={() => onPreview(true)}
              disabled={busy}
            >
              Preview Campaign
            </button>
            {readOnly ? null : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => submit('publish')}
                disabled={busy}
              >
                {pending === 'publish' ? 'Publishing…' : 'Publish Campaign'}
              </button>
            )}
          </div>

          {!readOnly && (dirty || canDiscardSaved) ? (
            <div className="action-group">
              <h3>Discard changes</h3>
              {dirty ? (
                <p className="muted">
                  Unsaved edits are only in this form. Discarding them shows the saved working copy
                  again.
                </p>
              ) : null}
              {canDiscardSaved ? (
                <p className="muted">
                  The saved working copy differs from the public campaign. Discarding unpublished
                  changes makes it equal to the public campaign again.
                </p>
              ) : null}
              <div className="button-row">
                {dirty ? (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setDialog('discard-edits')}
                    disabled={busy}
                  >
                    Discard unsaved edits
                  </button>
                ) : null}
                {canDiscardSaved ? (
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => setDialog('discard-saved')}
                    disabled={busy}
                  >
                    Discard unpublished changes
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="action-group">
            <h3>Application period</h3>
            {canClose ? (
              <>
                <p className="muted" id="close-note">
                  {dirty
                    ? 'Save as Draft or discard the unsaved edits first: closing applications reloads the form from the server.'
                    : 'Stops accepting applications now, before the closing date. This cannot be undone.'}
                </p>
                <div className="button-row">
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => setDialog('close')}
                    disabled={busy || dirty}
                    aria-describedby="close-note"
                  >
                    Close Applications
                  </button>
                </div>
              </>
            ) : (
              <p className="muted">
                {copy.applicationState === 'closed'
                  ? `Applications closed at ${formatInstant(copy.closesAt)}${copy.closedEarly ? ', before the planned closing date' : ''}. Publishing again does not reopen them.`
                  : copy.applicationState === 'upcoming'
                    ? 'Applications have not opened yet, so there is nothing to close.'
                    : copy.applicationState === 'open'
                      ? 'Applications are open.'
                      : 'Applications can be closed once the campaign is published and open.'}
              </p>
            )}
          </div>
        </section>
      </form>

      <ConfirmDialog
        open={dialog === 'close'}
        title="Close applications now?"
        confirmLabel={pending === 'close' ? 'Closing…' : 'Close Applications'}
        busy={busy}
        onConfirm={closeNow}
        onCancel={() => setDialog(null)}
      >
        <p>From this moment no more applications are accepted. The server sets the closing time.</p>
        <p>
          This cannot be undone: publishing again or changing the closing date does not reopen
          applications.
        </p>
        {copy.hasUnpublishedChanges ? (
          <p>Changes saved in the working copy but not published are kept, and stay unpublished.</p>
        ) : null}
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === 'discard-edits'}
        title="Discard unsaved edits?"
        confirmLabel="Discard unsaved edits"
        onConfirm={discardEdits}
        onCancel={() => setDialog(null)}
      >
        <p>
          The edits made on this page since the last save are lost. The working copy saved on the
          server and the public campaign do not change.
        </p>
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === 'discard-saved'}
        title="Discard unpublished changes?"
        confirmLabel={pending === 'discard' ? 'Discarding…' : 'Discard unpublished changes'}
        busy={busy}
        onConfirm={discardSaved}
        onCancel={() => setDialog(null)}
      >
        <p>
          The working copy saved on the server is replaced by the public campaign. Every change that
          was saved but not published is lost.
        </p>
        {dirty ? <p>The unsaved edits on this page are lost as well.</p> : null}
        <p>The public campaign does not change.</p>
      </ConfirmDialog>
    </div>
  );
}
