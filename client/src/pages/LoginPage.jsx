import { useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { isAborted } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { homeOf } from '../auth/roles.js';
import { Alert } from '../components/Alert.jsx';
import { Field } from '../components/Field.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { fieldErrorsFrom, unplacedMessages } from '../utils/fieldErrors.js';
import { safeReturnPath } from '../utils/returnTo.js';

const FIELDS = ['email', 'password'];

/** C2: sign-in with a demo account. The role comes from the user the API returns. */
export function LoginPage() {
  const { user, signIn, sessionExpired } = useAuth();
  const [params] = useSearchParams();
  const returnTo = safeReturnPath(params.get('returnTo'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({}); // field path -> message
  const [formError, setFormError] = useState(null); // a problem that belongs to no field
  const [pending, setPending] = useState(false);
  const sending = useRef(false);
  useDocumentTitle('Sign in');

  // Signed in (just now, or already): on to the screen that was asked for, or the role's home.
  // A screen of another role then explains itself; nobody is sent back here, so there is no loop.
  if (user) return <Navigate to={returnTo || homeOf(user.role)} replace />;

  async function handleSubmit(event) {
    event.preventDefault(); // no page reload
    if (sending.current) return; // one request at a time
    const found = {};
    if (!email.trim()) found.email = 'Enter your e-mail address.';
    if (!password) found.password = 'Enter your password.';
    setErrors(found);
    setFormError(null);
    const firstInvalid = FIELDS.find((name) => found[name]);
    if (firstInvalid) {
      document.getElementById(firstInvalid).focus();
      return;
    }
    sending.current = true;
    setPending(true);
    try {
      await signIn(email.trim(), password);
    } catch (error) {
      if (isAborted(error)) return;
      const fromApi = fieldErrorsFrom(error);
      setErrors(fromApi);
      const others = unplacedMessages(fromApi, FIELDS);
      // A 400 with messages for our two fields needs nothing above the form; anything else does.
      setFormError(
        Object.keys(fromApi).length && !others.length ? null : [error.message, ...others].join(' '),
      );
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  return (
    <div className="narrow">
      <PageHeader title="Sign in">
        <p className="lead">Use your ClubFlow account to continue.</p>
      </PageHeader>
      {sessionExpired ? (
        <Alert tone="warning">Your session is no longer valid. Sign in again to continue.</Alert>
      ) : null}
      {returnTo && !sessionExpired ? (
        <Alert tone="info">Sign in to continue to the screen you asked for.</Alert>
      ) : null}
      <form
        className="card form"
        onSubmit={handleSubmit}
        noValidate
        aria-labelledby="sign-in-form-title"
      >
        <h2 id="sign-in-form-title">Your account</h2>
        {formError ? (
          <Alert tone="danger" title="Sign-in did not work">
            {formError}
          </Alert>
        ) : null}
        <Field
          label="E-mail"
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errors.email}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />
        <div className="button-row">
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
      </form>
      <p className="muted">
        The demo accounts of this project are listed in <code>FRONTEND.md</code>.
      </p>
    </div>
  );
}
