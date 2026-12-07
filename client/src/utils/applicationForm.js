// The application form of C5 (docs/api/04-applications.md, POST /api/my/applications): the limits
// the form checks before it sends, the check of the CV file, and the six multipart parts.
// The messages are the API's own, so a field reads the same whichever side refused it.

export const CV_MAX_BYTES = 5 * 1024 * 1024; // 5 MB = 5 242 880 bytes (PO-05)
export const MAX_WORDS = 300;
export const MIN_WINDOWS = 3;
export const EMAIL_MAX = 254;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]+$/;
const PHONE = /^\+?\d{9,15}$/;
const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"

/** Words as the contract counts them: the trimmed text split on whitespace, the pieces counted (PO-05). */
export function wordCount(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/u).length : 0;
}

/**
 * Checks a chosen file the way the API does. The file name and the type the browser declares
 * prove nothing: a PDF is a file whose content starts with %PDF-. Only those five bytes are read,
 * and a file over the limit is refused before anything of it is read.
 * @returns {Promise<string | null>} the message, or null for a valid CV
 */
export async function checkCv(file) {
  if (file.size === 0) return 'The CV file is empty.';
  if (file.size > CV_MAX_BYTES)
    return `The CV is ${file.size} bytes; the limit is 5 MB (${CV_MAX_BYTES} bytes).`;
  const head = new Uint8Array(await file.slice(0, PDF_SIGNATURE.length).arrayBuffer());
  const isPdf =
    head.length === PDF_SIGNATURE.length && PDF_SIGNATURE.every((byte, i) => head[i] === byte);
  return isPdf ? null : 'The CV must be a PDF file.';
}

/**
 * The checks of the form, with the API's field paths: email, phone, motivation,
 * availabilityWindowIds, cv. `cv.state` is 'none', 'checking', 'valid' or 'invalid'.
 */
export function validateApplication({ email, phone, motivation, windowIds, cv }, offeredIds) {
  const errors = {};
  const mail = email.trim();
  if (!mail) errors.email = 'Enter your e-mail address.';
  else if (mail.length > EMAIL_MAX || !EMAIL.test(mail))
    errors.email = 'Enter an e-mail address of the form name@domain.tld, without spaces.';
  if (!PHONE.test(phone.trim()))
    errors.phone = 'Enter a phone number of 9 to 15 digits, with an optional leading +.';
  const words = wordCount(motivation);
  if (!words) errors.motivation = 'Write your motivation statement.';
  else if (words > MAX_WORDS)
    errors.motivation = `The motivation statement has ${words} words; the limit is ${MAX_WORDS}.`;
  const chosen = new Set(windowIds.filter((id) => offeredIds.includes(id))).size;
  if (chosen < MIN_WINDOWS) {
    errors.availabilityWindowIds = `Choose at least ${MIN_WINDOWS} different availability windows; ${chosen} ${chosen === 1 ? 'was' : 'were'} chosen.`;
  }
  if (cv.state === 'none') errors.cv = 'Attach your CV as a PDF file.';
  else if (cv.state === 'invalid') errors.cv = cv.message;
  return errors;
}

/**
 * The body of POST /api/my/applications: exactly six parts. availabilityWindowIds is repeated
 * once per window, in the order of the campaign. The name, student ID and faculty are not sent:
 * the server takes them from the account (PO-04).
 */
export function applicationFormData({ positionId, email, phone, motivation, windowIds, file }) {
  const form = new FormData();
  form.append('positionId', positionId);
  form.append('email', email.trim());
  form.append('phone', phone.trim());
  form.append('motivation', motivation.trim());
  for (const id of windowIds) form.append('availabilityWindowIds', id);
  form.append('cv', file, file.name);
  return form;
}
