// The stored session: the token and the user of the last sign-in, and nothing else. It lets a
// reload keep the session. No password and no business data is ever stored.
import { ROLES } from './roles.js';

const KEY = 'clubflow.session';
const text = (value) => typeof value === 'string' && value.length > 0;
const textOrNull = (value) => (typeof value === 'string' ? value : null);

/** The stored session, or null. Anything missing or malformed is thrown away. */
export function readSession() {
  let raw = null;
  try {
    raw = window.localStorage.getItem(KEY);
    const stored = raw ? JSON.parse(raw) : null;
    const u = stored && stored.user;
    if (
      stored &&
      text(stored.token) &&
      u &&
      text(u.id) &&
      text(u.fullName) &&
      text(u.email) &&
      Object.keys(ROLES).includes(u.role)
    ) {
      return {
        token: stored.token,
        user: {
          id: u.id,
          role: u.role,
          fullName: u.fullName,
          email: u.email,
          studentId: textOrNull(u.studentId),
          faculty: textOrNull(u.faculty),
          phone: textOrNull(u.phone),
        },
      };
    }
  } catch {
    // storage is unavailable or the value is not JSON
  }
  if (raw !== null) clearSession();
  return null;
}

export function writeSession(session) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    // without storage the session still works until the page is reloaded
  }
}

export function clearSession() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}
