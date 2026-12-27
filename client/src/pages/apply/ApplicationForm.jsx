import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { submitApplication } from '../../api/applications.js';
import { Alert } from '../../components/Alert.jsx';
import { ApiErrorAlert } from '../../components/ApiErrorAlert.jsx';
import { Choice } from '../../components/Choice.jsx';
import { Field } from '../../components/Field.jsx';
import { useFocusRequest } from '../../hooks/useFocusRequest.js';
import {
  CV_MAX_BYTES,
  MAX_WORDS,
  MIN_WINDOWS,
  applicationFormData,
  checkCv,
  validateApplication,
  wordCount,
} from '../../utils/applicationForm.js';
import { formatDate, withReadableInstants } from '../../utils/dates.js';
import { fieldErrorsFrom } from '../../utils/fieldErrors.js';
import { formatBytes } from '../../utils/files.js';

const PLACED = ['email', 'phone', 'motivation', 'availabilityWindowIds', 'cv'];
const NO_CV = { file: null, state: 'none', message: null };
const contactOf = (user) => ({
  userId: user.id,
  email: user.email || '',
  phone: user.phone || '',
  emailEdited: false,
  phoneEdited: false,
});
const FAILED = {
  CAMPAIGN_CLOSED: 'Applications are closed: the application was not sent',
  CAMPAIGN_NOT_OPEN: 'Applications are not open: the application was not sent',
};

/** 409 DUPLICATE_APPLICATION names the existing application in error.details[0].ids[0]. */
function existingApplicationId(error) {
  if (!error || error.code !== 'DUPLICATE_APPLICATION') return null;
  const first = Array.isArray(error.details) ? error.details[0] : null;
  return first && Array.isArray(first.ids) && typeof first.ids[0] === 'string'
    ? first.ids[0]
    : null;
}

/**
 * The fixed application form (PO-04, PO-05, PO-06). Everything the applicant entered stays in
 * the form when the API refuses it, the chosen CV included; nothing is kept in browser storage.
 */
export function ApplicationForm({ campaign, position, user, onClosed }) {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const focusOn = useFocusRequest(rootRef);
  const windows = campaign.availabilityWindows;
  const offeredIds = windows.map((w) => w.id);

  const [contact, setContact] = useState(() => contactOf(user));
  const [motivation, setMotivation] = useState('');
  const [windowIds, setWindowIds] = useState([]);
  const [cv, setCv] = useState(NO_CV);
  const [fileInputKey, setFileInputKey] = useState(0); // a new key gives an empty file input
  const cvChecks = useRef(0); // the number of the latest file choice; older checks are ignored
  const [attempted, setAttempted] = useState(false);
  const [apiErrors, setApiErrors] = useState({});
  const [failure, setFailure] = useState(null); // { error, hadFields }
  const [pending, setPending] = useState(false);
  const sending = useRef(false); // stops a second submission before the screen has re-rendered
  // False once the applicant has left this form (another page, another position, signing out).
  // The application is still sent; its answer then no longer moves them to another page.
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // The account shown is always the API's. When GET /api/auth/me corrects the details of the same
  // account, contact fields the applicant has not touched follow the account; edited ones stay,
  // and so do the motivation, the windows and the CV. A different account never reaches this
  // form: ApplyPage starts a new form for it (the form is keyed by the account id).
  useEffect(() => {
    setContact((current) => {
      const email = current.emailEdited ? current.email : user.email || '';
      const phone = current.phoneEdited ? current.phone : user.phone || '';
      return email === current.email && phone === current.phone
        ? current
        : { ...current, email, phone };
    });
  }, [user]);

  const values = { email: contact.email, phone: contact.phone, motivation, windowIds, cv };
  const localErrors = attempted ? validateApplication(values, offeredIds) : {};
  // A file that failed its check is reported at once, before any attempt to send.
  const errorAt = (path) =>
    localErrors[path] ||
    apiErrors[path] ||
    (path === 'cv' && cv.state === 'invalid' ? cv.message : undefined);
  const localCount = Object.keys(localErrors).length;
  const unplaced = Object.entries(apiErrors)
    .filter(([path]) => !PLACED.includes(path))
    .map(([, message]) => message);
  const showFailure = failure && (!failure.hadFields || Object.keys(apiErrors).length > 0);
  const words = wordCount(motivation);

  function forget(path) {
    setApiErrors((current) => {
      if (!(path in current)) return current;
      const next = { ...current };
      delete next[path];
      return next;
    });
  }
  const changeContact = (key) => (event) => {
    const { value } = event.target;
    setContact((current) => ({ ...current, [key]: value, [`${key}Edited`]: true }));
    forget(key);
  };
  function toggleWindow(id, on) {
    // kept in the order of the campaign's windows, each id once
    setWindowIds((current) =>
      offeredIds.filter((windowId) => (windowId === id ? on : current.includes(windowId))),
    );
    forget('availabilityWindowIds');
  }

  function chooseFile(event) {
    const { files } = event.target;
    const check = ++cvChecks.current;
    forget('cv');
    if (!files || files.length === 0) {
      setCv(NO_CV);
      return;
    }
    if (files.length > 1) {
      setCv({ file: null, state: 'invalid', message: 'Attach exactly one CV file.' });
      return;
    }
    const file = files[0];
    setCv({ file, state: 'checking', message: null });
    checkCv(file).then(
      (message) => {
        if (check === cvChecks.current)
          setCv({ file, state: message ? 'invalid' : 'valid', message });
      },
      () => {
        if (check === cvChecks.current)
          setCv({
            file,
            state: 'invalid',
            message: 'The file could not be read. Choose it again.',
          });
      },
    );
  }
  function removeFile() {
    cvChecks.current += 1;
    setCv(NO_CV);
    setFileInputKey((key) => key + 1);
    forget('cv');
    focusOn({ id: 'cv' });
  }

  async function submit(event) {
    event.preventDefault();
    if (sending.current || cv.state === 'checking') return;
    setAttempted(true);
    setFailure(null);
    setApiErrors({});
    if (Object.keys(validateApplication(values, offeredIds)).length > 0) {
      focusOn('invalid'); // nothing is sent; the messages are next to the fields
      return;
    }
    sending.current = true;
    setPending(true);
    try {
      const created = await submitApplication(
        applicationFormData({
          positionId: position.id,
          email: contact.email,
          phone: contact.phone,
          motivation,
          windowIds: offeredIds.filter((id) => windowIds.includes(id)),
          file: cv.file,
        }),
      );
      if (!mounted.current) return; // the applicant went elsewhere while it was sent: they stay there
      navigate(`/applicant/applications/${encodeURIComponent(created.id)}`, {
        state: { notice: 'submitted' },
      });
    } catch (error) {
      if (!mounted.current) return;
      const existingId = existingApplicationId(error);
      if (existingId) {
        navigate(`/applicant/applications/${encodeURIComponent(existingId)}`, {
          state: { notice: 'duplicate' },
        });
        return;
      }
      sending.current = false;
      setPending(false);
      if (error.code === 'CAMPAIGN_CLOSED') onClosed();
      const fields = fieldErrorsFrom(error);
      setApiErrors(fields);
      setFailure({ error, hadFields: Object.keys(fields).length > 0 });
      focusOn('invalid');
    }
  }

  const windowError = errorAt('availabilityWindowIds');
  let cvHint = `One PDF file of at most 5 MB (${CV_MAX_BYTES.toLocaleString('en-US')} bytes).`;
  if (cv.file) {
    const chosen = `Selected: ${cv.file.name}, ${formatBytes(cv.file.size)}.`;
    if (cv.state === 'checking') cvHint = `${chosen} Checking the file…`;
    else if (cv.state === 'valid') cvHint = `${chosen} It is a PDF within the limit.`;
    else cvHint = chosen;
  }

  return (
    <form
      className="page-stack"
      ref={rootRef}
      noValidate
      onSubmit={submit}
      aria-label={`Application for ${position.title}`}
    >
      {showFailure || localCount > 0 ? (
        <div data-message tabIndex={-1} className="message-region">
          {showFailure ? (
            <ApiErrorAlert
              title={FAILED[failure.error.code] || 'The application was not sent'}
              error={{ ...failure.error, message: withReadableInstants(failure.error.message) }}
              more={unplaced}
            >
              <p>
                {failure.hadFields ? 'The messages are next to the fields. ' : ''}
                Everything you entered is still in the form, including the CV file and the windows
                you chose.
              </p>
            </ApiErrorAlert>
          ) : (
            <Alert tone="danger" title="The application was not sent">
              <p>
                {localCount === 1 ? '1 field needs' : `${localCount} fields need`} attention.
                Nothing was sent, and your values are still in the form.
              </p>
            </Alert>
          )}
        </div>
      ) : null}

      <fieldset className="form-shell" disabled={pending}>
        <section className="card" aria-labelledby="details-title">
          <h2 id="details-title">Your details</h2>
          <p className="muted">
            Your name, student ID and faculty come from your account and cannot be changed here. The
            e-mail address and phone number are used for this application only: changing them does
            not change your account or your other applications.
          </p>
          <div className="field-grid field-grid-3">
            {[
              ['Full name', 'fullName'],
              ['Student ID', 'studentId'],
              ['Faculty', 'faculty'],
            ].map(([label, name]) => (
              // read-only text areas of one line: a long name or faculty wraps instead of being cut
              <Field
                key={name}
                as="textarea"
                rows={1}
                className="fits-content"
                label={label}
                name={name}
                value={user[name] || ''}
                readOnly
              />
            ))}
          </div>
          <div className="field-grid field-grid-2">
            <Field
              label="E-mail"
              name="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              maxLength={254}
              value={contact.email}
              onChange={changeContact('email')}
              error={errorAt('email')}
            />
            <Field
              label="Phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={16}
              value={contact.phone}
              onChange={changeContact('phone')}
              error={errorAt('phone')}
              hint="9 to 15 digits, with an optional + in front"
            />
          </div>
        </section>

        <section className="card" aria-labelledby="motivation-title">
          <h2 id="motivation-title">Motivation statement</h2>
          <Field
            as="textarea"
            label={`Why do you want to join as ${position.title}?`}
            name="motivation"
            rows={8}
            value={motivation}
            onChange={(event) => {
              setMotivation(event.target.value);
              forget('motivation');
            }}
            error={errorAt('motivation')}
            hint={`${words} of ${MAX_WORDS} words${words > MAX_WORDS ? `: ${words - MAX_WORDS} too many` : ''}. Words are counted between spaces and line breaks.`}
          />
        </section>

        <section className="card" aria-labelledby="availability-title">
          <h2 id="availability-title">Availability on the interview day</h2>
          <p className="muted">
            Interviews take place on{' '}
            <time dateTime={campaign.interviewDate}>{formatDate(campaign.interviewDate)}</time>.
            Tick every window in which you could come, at least {MIN_WINDOWS}. These are your
            availability choices, not interview appointments: if you are shortlisted, the club
            confirms one interview time later. Times are Vietnam time (UTC+7).
          </p>
          <fieldset className="choice-group">
            <legend>Windows in which you are available (at least {MIN_WINDOWS})</legend>
            <div className="choice-list">
              {windows.map((w) => (
                <Choice
                  key={w.id}
                  id={`window-${w.id}`}
                  label={`${w.startTime}–${w.endTime}`}
                  checked={windowIds.includes(w.id)}
                  onChange={(event) => toggleWindow(w.id, event.target.checked)}
                  invalid={Boolean(windowError)}
                  describedBy={
                    windowError
                      ? 'availability-count availabilityWindowIds-error'
                      : 'availability-count'
                  }
                />
              ))}
            </div>
            <p className="field-hint" id="availability-count">
              {windowIds.length} of {windows.length} windows chosen.
            </p>
            {windowError ? (
              <p className="field-error" id="availabilityWindowIds-error">
                {windowError}
              </p>
            ) : null}
          </fieldset>
        </section>

        <section className="card" aria-labelledby="cv-title">
          <h2 id="cv-title">CV</h2>
          <Field
            key={fileInputKey}
            type="file"
            label="CV file (PDF)"
            name="cv"
            accept=".pdf,application/pdf"
            onChange={chooseFile}
            error={errorAt('cv')}
            hint={cvHint}
          />
          {cv.file ? (
            <div className="button-row">
              <button type="button" className="btn btn-small" onClick={removeFile}>
                Remove the file
              </button>
            </div>
          ) : null}
        </section>
      </fieldset>

      <section className="card" aria-labelledby="send-title">
        <h2 id="send-title">Send the application</h2>
        <p className="muted">
          The club sees the application as soon as it is sent. You can apply for other positions
          too; each application is a separate record and is decided on its own.
        </p>
        <div className="button-row">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={pending || cv.state === 'checking'}
          >
            {pending
              ? 'Submitting…'
              : cv.state === 'checking'
                ? 'Checking the CV…'
                : 'Submit application'}
          </button>
        </div>
      </section>
    </form>
  );
}
