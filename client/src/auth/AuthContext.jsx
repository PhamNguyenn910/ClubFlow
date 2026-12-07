import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { getMe, login } from '../api/auth.js';
import { ApiError, setAuthToken, setUnauthenticatedHandler } from '../api/client.js';
import { clearSession, readSession, writeSession } from './session.js';

const AuthContext = createContext(null);

/** The signed-in user and the token, for every screen: `const { user, signIn, signOut } = useAuth();` */
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth is used outside <AuthProvider>.');
  return value;
}

export function AuthProvider({ children }) {
  // The session of the last sign-in is restored here, before anything is requested, so a
  // protected screen opened directly shows its own loading, error or empty state.
  const [session, setSession] = useState(() => {
    const stored = readSession();
    setAuthToken(stored ? stored.token : null);
    return stored;
  });
  const [sessionExpired, setSessionExpired] = useState(false);
  const current = useRef(session); // the session as of now, for answers that arrive later
  const attempts = useRef(0); // counts sign-ins and sign-outs, to recognise an outdated answer
  const confirmedToken = useRef(null); // the token whose user the API has already told us

  /** The one place the session changes: memory, the API module and the stored copy together. */
  const replaceSession = useCallback((next) => {
    current.current = next;
    setAuthToken(next ? next.token : null);
    if (next) writeSession(next);
    else clearSession();
    setSession(next);
  }, []);

  const signIn = useCallback(
    async (email, password) => {
      const attempt = ++attempts.current;
      const answer = await login(email, password);
      // Signed out, or signed in again, while this request was out: its answer is outdated.
      if (attempt !== attempts.current)
        throw new ApiError({ kind: 'aborted', message: 'The request was cancelled.' });
      confirmedToken.current = answer.token;
      setSessionExpired(false);
      replaceSession({ token: answer.token, user: answer.user });
      return answer.user;
    },
    [replaceSession],
  );

  /** Signing out happens here only: there is no request for it (docs/api/README.md, section 13). */
  const signOut = useCallback(() => {
    attempts.current += 1;
    confirmedToken.current = null;
    setSessionExpired(false);
    replaceSession(null);
  }, [replaceSession]);

  // 401 UNAUTHENTICATED is the only answer that ends a session, and only the session whose
  // token was refused: an old request cannot end a newer session.
  useEffect(() => {
    setUnauthenticatedHandler((refusedToken) => {
      if (current.current && current.current.token === refusedToken) {
        attempts.current += 1;
        setSessionExpired(true);
        replaceSession(null);
      }
    });
    return () => setUnauthenticatedHandler(null);
  }, [replaceSession]);

  // A restored session is confirmed once with GET /api/auth/me. Its 401 ends the session (above).
  // Any other failure (a 500, a slow or missing answer) leaves the user signed in.
  const token = session ? session.token : null;
  useEffect(() => {
    if (!token || confirmedToken.current === token) return undefined;
    const controller = new AbortController();
    getMe({ signal: controller.signal }).then(
      (user) => {
        if (controller.signal.aborted || !current.current || current.current.token !== token)
          return;
        confirmedToken.current = token;
        replaceSession({ token, user });
      },
      () => {}, // not confirmed this time; the stored user stays
    );
    return () => controller.abort();
  }, [token, replaceSession]);

  const value = useMemo(
    () => ({ user: session ? session.user : null, token, sessionExpired, signIn, signOut }),
    [session, token, sessionExpired, signIn, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
