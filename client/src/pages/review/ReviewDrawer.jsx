import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { getApplication, updateApplication } from '../../api/applications.js';
import { Alert } from '../../components/Alert.jsx';
import { ApiErrorAlert } from '../../components/ApiErrorAlert.jsx';
import { Badge } from '../../components/Badge.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { CvViewer } from '../../components/CvViewer.jsx';
import { EmptyState, ErrorState, Loading } from '../../components/DataStates.jsx';
import { Field } from '../../components/Field.jsx';
import { useApiData } from '../../hooks/useApiData.js';
import { useFocusRequest } from '../../hooks/useFocusRequest.js';
import { screeningOf } from '../../utils/applicationStatus.js';
import { formatInstant } from '../../utils/dates.js';
import { fieldErrorsFrom } from '../../utils/fieldErrors.js';

const NOTE_MAX = 1000;
const MESSAGE_MAX = 300;
const PLACED = ['internalNote', 'screeningMessage'];
const FAILED = {
  note: 'The note was not saved',
  message: 'The message was not saved',
  shortlist: 'The application was not shortlisted',
  reject: 'The application was not rejected',
};
/** The note and the message as the server holds them, as the text boxes show them. */
const savedOf = (application) => ({
  note: application.screening.internalNote || '',
  message: application.screening.message || '',
});

/** The drawer: the application of the address, beside the list. The child route of Application Review. */
export function ReviewDrawer() {
  const { applicationId } = useParams();
  const context = useOutletContext();
  // A new key for each application: nothing of the previous one, its CV or the text in its
  // boxes, is ever shown under the identity of this one.
  return <ReviewPanel key={applicationId} applicationId={applicationId} {...context} />;
}

function ReviewPanel({ applicationId, closeTo, retryFailed, retryApplication, ...rest }) {
  const detail = useApiData((signal) => getApplication(applicationId, { signal }), [applicationId]);
  const application = detail.status === 'ready' ? detail.data : null;
  const missing = detail.status === 'error' && detail.error.status === 404;
  const failed = detail.status === 'error' && !missing;
  // While the application has failed, the Retry of the screen, here or at the list, loads it too.
  const reloadDetail = detail.reload;
  useEffect(() => {
    if (!failed) return undefined;
    retryApplication.current = reloadDetail;
    return () => {
      retryApplication.current = null;
    };
  }, [failed, reloadDetail, retryApplication]);
  return (
    <section className="drawer" aria-labelledby="drawer-title">
      <div className="drawer-head">
        <h2 id="drawer-title" tabIndex={-1}>
          Application {applicationId}
          {application ? <span className="drawer-subtitle">{application.fullName}</span> : null}
        </h2>
        <Link
          className="btn btn-small"
          to={closeTo}
          aria-label={`Close application ${applicationId}`}
        >
          Close
        </Link>
      </div>
      {detail.status === 'loading' ? (
        <Loading label={`Loading application ${applicationId}…`} />
      ) : null}
      {missing ? (
        <EmptyState title={`There is no application ${applicationId}`}>
          <p>
            The address names an application that does not exist. Close this panel to go back to the
            list.
          </p>
        </EmptyState>
      ) : null}
      {failed ? (
        <ErrorState
          title="The application could not be loaded"
          error={detail.error}
          onRetry={retryFailed}
        />
      ) : null}
      {application ? (
        <ReviewDetail
          application={application}
          setApplication={detail.setData}
          reloadDetail={reloadDetail}
          retryFailed={retryFailed}
          {...rest}
        />
      ) : null}
    </section>
  );
}

function ReviewDetail({
  application,
  setApplication,
  reloadDetail,
  campaignState,
  retryFailed,
  confirmedAt,
  windows,
  drafts,
  onDecided,
  reloadAll,
}) {
  const { id } = application;
  const rootRef = useRef(null);
  const focusOn = useFocusRequest(rootRef);
  const saved = savedOf(application);
  const draft = drafts.get(id); // text typed earlier in this visit and not saved: it is kept
  const [note, setNote] = useState(draft ? draft.note : saved.note);
  const [message, setMessage] = useState(draft ? draft.message : saved.message);
  const [pending, setPending] = useState(null); // 'note' | 'message' | 'shortlist' | 'reject'
  const busy = useRef(false); // one request at a time, even before the screen re-renders
  const [dialog, setDialog] = useState(null); // 'shortlist' | 'reject'
  const [result, setResult] = useState(null); // { action, answer } | { action, error }
  const [fieldErrors, setFieldErrors] = useState({});

  const status = application.screening.status;
  const label = screeningOf(status);
  const noteDirty = note !== saved.note;
  const messageDirty = message !== saved.message;
  const errorAt = (path) => fieldErrors[path];
  const unplaced = Object.entries(fieldErrors)
    .filter(([path]) => !PLACED.includes(path))
    .map(([, text]) => text);
  // Screening can change only while the schedule is not confirmed, and only once that is known.
  const canEdit = campaignState === 'ready' && !confirmedAt;

  /** Keeps the unsaved text of this application for the rest of the visit, or forgets it once saved. */
  function remember(nextNote, nextMessage, now) {
    if (nextNote === now.note && nextMessage === now.message) drafts.delete(id);
    else drafts.set(id, { note: nextNote, message: nextMessage });
  }
  function forgetError(path) {
    setFieldErrors((current) => {
      if (!(path in current)) return current;
      const next = { ...current };
      delete next[path];
      return next;
    });
  }

  /** The checks of the form before anything is sent. */
  function valid(fields) {
    const errors = {};
    if (fields.includes('internalNote') && note.trim().length > NOTE_MAX)
      errors.internalNote = `The internal note must be text of at most ${NOTE_MAX} characters.`;
    if (fields.includes('screeningMessage') && message.trim().length > MESSAGE_MAX) {
      errors.screeningMessage = `The message for the applicant must be text of at most ${MESSAGE_MAX} characters.`;
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length) focusOn('invalid');
    return Object.keys(errors).length === 0;
  }

  /** One PATCH with the changes; the drawer then shows the application as the server answered it. */
  async function send(action, changes) {
    if (busy.current) return;
    busy.current = true;
    setPending(action);
    setResult(null);
    setFieldErrors({});
    try {
      const answer = await updateApplication(id, changes);
      const now = savedOf(answer);
      setApplication(answer);
      // What was sent now equals what is saved; text that was not part of the request stays as it is.
      // Only a Shortlist Candidate that was sent (and confirmed first when a message was there)
      // removes the message. Saving the note of a shortlisted application keeps a message typed
      // for a possible rejection: it was not part of the request.
      const nextNote = 'internalNote' in changes ? now.note : note;
      const nextMessage =
        'screeningMessage' in changes || changes.screeningStatus === 'shortlisted'
          ? now.message
          : message;
      setNote(nextNote);
      setMessage(nextMessage);
      remember(nextNote, nextMessage, now);
      setResult({ action, answer });
      if ('screeningStatus' in changes) onDecided(answer);
      focusOn('message');
    } catch (error) {
      setFieldErrors(fieldErrorsFrom(error));
      setResult({ action, error });
      focusOn('invalid');
    } finally {
      busy.current = false;
      setPending(null);
      setDialog(null);
    }
  }

  const withNote = (changes) => (noteDirty ? { ...changes, internalNote: note } : changes);
  function saveNote() {
    if (valid(['internalNote'])) send('note', { internalNote: note });
  }
  function saveMessage() {
    if (valid(['internalNote', 'screeningMessage']))
      send('message', withNote({ screeningMessage: message.trim() ? message : null }));
  }
  function shortlist() {
    if (valid(['internalNote'])) send('shortlist', withNote({ screeningStatus: 'shortlisted' }));
  }
  function startShortlist() {
    // Shortlisting removes the message for the applicant: ask first when there is one to lose.
    if (status === 'rejected' || message.trim()) setDialog('shortlist');
    else shortlist();
  }
  function reject() {
    if (valid(['internalNote', 'screeningMessage']))
      send(
        'reject',
        withNote({
          screeningStatus: 'rejected',
          screeningMessage: message.trim() ? message : null,
        }),
      );
  }

  let success = null;
  if (result && result.answer) {
    const name = result.answer.fullName;
    success = {
      note: ['Internal note saved', 'The note is private. The CV screening status did not change.'],
      message: ['Message saved', `${name} sees the new message with the rejection of ${id}.`],
      shortlist: [
        'Application shortlisted',
        `${name} sees “Shortlisted” for ${id} now. Their other applications did not change.`,
      ],
      reject: [
        'Application rejected',
        `${name} sees “Rejected at CV screening” for ${id} now${result.answer.screening.message ? ', with your message' : ''}. Their other applications did not change.`,
      ],
    }[result.action];
  }
  const chosenWindows = application.availabilityWindowIds;

  return (
    <div className="drawer-body" ref={rootRef}>
      <div className="drawer-section">
        <h3>Applicant</h3>
        <dl className="facts">
          <div>
            <dt>Full name</dt>
            <dd>{application.fullName}</dd>
          </div>
          <div>
            <dt>Student ID</dt>
            <dd>{application.studentId}</dd>
          </div>
          <div>
            <dt>Faculty</dt>
            <dd>{application.faculty}</dd>
          </div>
          <div>
            <dt>E-mail for this application</dt>
            <dd>{application.email}</dd>
          </div>
          <div>
            <dt>Phone for this application</dt>
            <dd>{application.phone}</dd>
          </div>
        </dl>
      </div>

      <div className="drawer-section">
        <h3>Application</h3>
        <dl className="facts">
          <div>
            <dt>Position</dt>
            <dd>{application.positionTitle}</dd>
          </div>
          <div>
            <dt>Department</dt>
            <dd>{application.department}</dd>
          </div>
          <div>
            <dt>Submitted</dt>
            <dd>
              <time dateTime={application.submittedAt}>
                {formatInstant(application.submittedAt)}
              </time>
            </dd>
          </div>
          <div>
            <dt>Availability chosen</dt>
            <dd>
              {chosenWindows.length === 0
                ? 'None returned'
                : chosenWindows
                    .map((windowId) =>
                      windows[windowId]
                        ? `${windows[windowId].startTime}–${windows[windowId].endTime}`
                        : `window ${windowId}`,
                    )
                    .join(', ')}
            </dd>
          </div>
        </dl>
      </div>

      <div className="drawer-section">
        <h3>Motivation statement</h3>
        <p className="prose">{application.motivation}</p>
        <p className="muted">
          {application.motivationWordCount}{' '}
          {application.motivationWordCount === 1 ? 'word' : 'words'}
        </p>
      </div>

      <div className="drawer-section">
        <CvViewer
          key={id}
          applicationId={id}
          fileName={application.cvFileName}
          sizeBytes={application.cvSizeBytes}
          headingLevel={3}
        />
      </div>

      <div className="drawer-section">
        <h3 id={`screening-${id}-title`}>CV screening</h3>
        <p className="screening-status">
          <Badge tone={label.tone}>{label.short}</Badge>
          <span className="muted">
            {application.screening.decidedAt
              ? `Decided ${formatInstant(application.screening.decidedAt)}`
              : 'Not reviewed yet'}
          </span>
        </p>

        {result ? (
          <div data-message tabIndex={-1} className="message-region">
            {result.error ? (
              <ApiErrorAlert title={FAILED[result.action]} error={result.error} more={unplaced}>
                <p>
                  {Object.keys(fieldErrors).some((path) => PLACED.includes(path))
                    ? 'The messages are next to the fields. '
                    : ''}
                  Your note and message are still in the form.
                </p>
                {result.error.code === 'SCHEDULE_CONFIRMED' ? (
                  <div className="button-row">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        reloadAll();
                        reloadDetail();
                      }}
                    >
                      Load the current state
                    </button>
                  </div>
                ) : null}
              </ApiErrorAlert>
            ) : (
              <Alert tone="success" title={success[0]}>
                <p>{success[1]}</p>
              </Alert>
            )}
          </div>
        ) : null}

        {confirmedAt ? (
          <ReadOnlyScreening
            saved={saved}
            note={note}
            message={message}
            confirmedAt={confirmedAt}
          />
        ) : (
          <form
            className="screening-form"
            noValidate
            onSubmit={(event) => event.preventDefault()}
            aria-labelledby={`screening-${id}-title`}
          >
            {campaignState === 'loading' ? (
              <p className="muted">Checking whether the interview schedule is confirmed…</p>
            ) : null}
            {campaignState === 'error' ? (
              <Alert tone="warning" title="Screening actions are unavailable">
                <p>
                  The published campaign could not be loaded, so it is not known whether the
                  schedule is confirmed.
                </p>
                <div className="button-row">
                  <button type="button" className="btn btn-secondary" onClick={retryFailed}>
                    Retry
                  </button>
                </div>
              </Alert>
            ) : null}
            <fieldset className="form-shell" disabled={pending !== null || !canEdit}>
              <Field
                as="textarea"
                label="Internal note (private)"
                name="internalNote"
                rows={4}
                maxLength={NOTE_MAX}
                value={note}
                onChange={(event) => {
                  setNote(event.target.value);
                  remember(event.target.value, message, saved);
                  forgetError('internalNote');
                }}
                error={errorAt('internalNote')}
                hint={`Only Executives see this note; it is never shown to the applicant or to interviewers. ${note.trim().length} of ${NOTE_MAX} characters.`}
              />
              <div className="button-row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={saveNote}
                  disabled={!noteDirty}
                >
                  {pending === 'note' ? 'Saving the note…' : 'Save note'}
                </button>
                {noteDirty ? <Badge tone="warning">Note not saved</Badge> : null}
              </div>

              <Field
                as="textarea"
                label="Message for the applicant (sent with a rejection)"
                name="screeningMessage"
                rows={3}
                maxLength={MESSAGE_MAX}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  remember(note, event.target.value, saved);
                  forgetError('screeningMessage');
                }}
                error={errorAt('screeningMessage')}
                hint={`Optional. The applicant reads it only when this application is rejected. ${message.trim().length} of ${MESSAGE_MAX} characters.`}
              />
              {status === 'rejected' ? (
                <div className="button-row">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={saveMessage}
                    disabled={!messageDirty}
                  >
                    {pending === 'message' ? 'Saving the message…' : 'Save message'}
                  </button>
                  {messageDirty ? <Badge tone="warning">Message not saved</Badge> : null}
                </div>
              ) : null}

              <div className="action-group">
                <h4>Decision</h4>
                <p className="muted">
                  Shortlist Candidate and Reject record the decision for this application only and
                  show it to the applicant at once. Both also save the internal note if it has
                  unsaved changes. Reject sends the message above; Shortlist Candidate does not send
                  it and removes any earlier message.
                </p>
                <div className="button-row">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={startShortlist}
                    disabled={status === 'shortlisted'}
                  >
                    {pending === 'shortlist' ? 'Shortlisting…' : 'Shortlist Candidate'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => setDialog('reject')}
                    disabled={status === 'rejected'}
                  >
                    {pending === 'reject' ? 'Rejecting…' : 'Reject'}
                  </button>
                </div>
              </div>
            </fieldset>
          </form>
        )}
      </div>

      <ConfirmDialog
        open={dialog === 'reject'}
        title={`Reject application ${id}?`}
        confirmLabel={pending === 'reject' ? 'Rejecting…' : 'Reject'}
        busy={pending !== null}
        onConfirm={reject}
        onCancel={() => setDialog(null)}
      >
        <p>
          {application.fullName} sees “Rejected at CV screening” for {id} (
          {application.positionTitle}) at once.
        </p>
        <p>
          {message.trim()
            ? 'Your message for the applicant is sent with it.'
            : 'No message for the applicant is sent.'}
        </p>
        <p>
          The student&apos;s other applications do not change. The decision can be changed until the
          interview schedule is confirmed.
        </p>
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === 'shortlist'}
        title={`Shortlist application ${id}?`}
        confirmLabel={pending === 'shortlist' ? 'Shortlisting…' : 'Shortlist Candidate'}
        busy={pending !== null}
        onConfirm={shortlist}
        onCancel={() => setDialog(null)}
      >
        <p>
          {application.fullName} sees “Shortlisted” for {id} at once. Shortlisted is not an
          admission.
        </p>
        <p>
          {status === 'rejected' ? 'This replaces the rejection. ' : ''}
          The message for the applicant is not sent
          {message.trim() || saved.message ? ' and is removed' : ''}.
        </p>
      </ConfirmDialog>
    </div>
  );
}

/** After the schedule is confirmed: the screening as it is saved, and any text of this visit that was not saved. */
function ReadOnlyScreening({ saved, note, message, confirmedAt }) {
  const unsaved = note !== saved.note || message !== saved.message;
  return (
    <div className="screening-readonly">
      <p className="muted">
        The interview schedule was confirmed on {formatInstant(confirmedAt)}: the CV screening of
        this application is final.
      </p>
      <dl className="facts">
        <div>
          <dt>Internal note (private)</dt>
          <dd className="prose">{saved.note || 'No internal note.'}</dd>
        </div>
        <div>
          <dt>Message for the applicant</dt>
          <dd className="prose">{saved.message || 'No message.'}</dd>
        </div>
      </dl>
      {unsaved ? (
        <Alert tone="warning" title="Text from this visit that was not saved">
          {note !== saved.note ? (
            <p className="prose">
              <strong>Internal note:</strong> {note || '(empty)'}
            </p>
          ) : null}
          {message !== saved.message ? (
            <p className="prose">
              <strong>Message:</strong> {message || '(empty)'}
            </p>
          ) : null}
          <p>It was not saved before the schedule was confirmed, and it can no longer be.</p>
        </Alert>
      ) : null}
    </div>
  );
}
