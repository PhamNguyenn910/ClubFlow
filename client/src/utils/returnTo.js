// Where to go after sign-in. The path travels in the address of the sign-in screen
// (/login?returnTo=/applicant/apply/pos-content), so it survives a reload and a direct visit.

/** The sign-in address that comes back to `location` afterwards. */
export function loginPathFor(location) {
  const target = `${location.pathname}${location.search || ''}${location.hash || ''}`;
  return `/login?returnTo=${encodeURIComponent(target)}`;
}

/**
 * The value of returnTo when it is a path inside this app, otherwise null. An address on
 * another site, a protocol-relative address (//host) and the sign-in screen itself are refused.
 */
export function safeReturnPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return null;
  if (/[\\\u0000-\u001f]/.test(value)) return null;
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin || url.pathname === '/login') return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}
