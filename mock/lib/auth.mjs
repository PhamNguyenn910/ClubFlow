// docs/api/01-auth.md: demo accounts, fixed tokens, the signed-in user.
import { ApiError, Fields } from './http.mjs';

const tokenOf = (user) => `token-${user.id}`;
const userView = (u) => ({ id: u.id, role: u.role, fullName: u.fullName, email: u.email, studentId: u.studentId, faculty: u.faculty, phone: u.phone });
/** Only the demo accounts can sign in; the other applicants of the fixture have no password and no token. */
const canSignIn = (u) => typeof u.password === 'string';

/** The account a request is made for, from `Authorization: Bearer <token>`; null when there is none. */
export function authenticate(S, header) {
  const m = /^Bearer (\S+)$/i.exec(typeof header === 'string' ? header.trim() : '');
  if (!m) return null;
  return S.users.find((u) => canSignIn(u) && tokenOf(u) === m[1]) || null;
}

export function login({ S, json }) {
  const body = json();
  const f = new Fields();
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email) f.add('email', 'Enter your e-mail address.');
  if (!password) f.add('password', 'Enter your password.');
  f.check();
  const user = S.users.find((u) => canSignIn(u) && u.email.toLowerCase() === email.toLowerCase());
  // An unknown e-mail and a wrong password are not told apart.
  if (!user || user.password !== password) throw new ApiError(401, 'INVALID_CREDENTIALS', 'The e-mail or the password is not correct.');
  return { status: 200, json: { token: tokenOf(user), user: userView(user) } };
}

export function me({ user }) {
  return { status: 200, json: userView(user) };
}
