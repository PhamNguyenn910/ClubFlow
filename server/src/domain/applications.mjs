// docs/api/04-applications.md (the applicant's side, CV files) and 05-screening.md (the
// Executive's review, the application list and its CSV export).
import { startOfDay } from './clock.mjs';
import { applicationState } from './campaign.mjs';
import {
  isStorageText,
  INVALID_TEXT,
  Fields,
  conflict,
  forbidden,
  invalidBody,
  issue,
  notFound,
  validation,
} from './http.mjs';
import { applicationOf, bySubmission, confirmed, positionOf, roomOf, userOf } from './store.mjs';

export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const noApplication = (id) => notFound(`There is no application ${id}.`);
/** Words as the form counts them: the trimmed text split on whitespace (PO-05). */
export const wordCount = (text) => (text.trim() ? text.trim().split(/\s+/u).length : 0);

// ---------------------------------------------------------------- views

/** The part shared by the applicant view and the Executive's detail: `id` … `cvSizeBytes`. */
export function core(S, a) {
  const p = positionOf(S, a.positionId);
  return {
    id: a.id,
    positionId: a.positionId,
    positionTitle: p.title,
    department: p.department,
    submittedAt: a.submittedAt,
    fullName: a.fullName,
    studentId: a.studentId,
    faculty: a.faculty,
    email: a.email,
    phone: a.phone,
    motivation: a.motivation,
  };
}

/** What the applicant sees: no internal note, no assessment, no recommendation, no unpublished result. */
function applicantView(S, a) {
  const interview = confirmed(S) ? a.interview : null; // never while the schedule is a draft
  const publishedAt = S.results.publishedAt;
  return {
    ...core(S, a),
    availabilityWindowIds: [...a.availabilityWindowIds],
    cvFileName: a.cvFileName,
    cvSizeBytes: a.cvSizeBytes,
    screening: { status: a.screening.status, message: a.screening.message },
    interview: {
      date: interview ? S.campaign.published.interviewDate : null,
      startTime: interview ? interview.startTime : null,
      endTime: interview ? interview.endTime : null,
      roomName: interview ? roomOf(S, interview.roomId).name : null,
      interviewerName: interview ? userOf(S, interview.interviewerId).fullName : null,
    },
    finalResult: {
      decision: publishedAt ? a.decision : null,
      publishedAt: publishedAt && a.decision ? publishedAt : null,
    },
  };
}

// ---------------------------------------------------------------- the applicant's side

export function listMine({ S, user }) {
  return {
    status: 200,
    json: {
      items: S.applications
        .filter((a) => a.userId === user.id)
        .sort(bySubmission)
        .map((a) => applicantView(S, a)),
    },
  };
}

export function getMine({ S, user, params }) {
  const a = applicationOf(S, params.id);
  if (!a) throw noApplication(params.id);
  if (a.userId !== user.id) throw forbidden('This application belongs to another applicant.');
  return { status: 200, json: applicantView(S, a) };
}

/** The first value of a text part, trimmed; '' when the part is missing or empty. */
const part = (form, name) => (form.texts.get(name)?.[0] ?? '').trim();

/** U+0000 to U+001F and U+007F. */
const isControlCharacter = (ch) => ch.codePointAt(0) < 0x20 || ch === '\u007f';

/** Keeps the file's own name: no folders, no control characters, at most 120 characters. */
function safeFileName(name) {
  const last = String(name || '')
    .split(/[\\/]/)
    .pop();
  const base = Array.from(last)
    .filter((ch) => !isControlCharacter(ch))
    .join('')
    .trim();
  return Array.from(base).slice(-120).join('') || 'cv.pdf';
}

export function submit({ S, clock, user, form }) {
  // 2. no campaign published
  if (!S.campaign.published)
    throw conflict(
      'CAMPAIGN_NOT_OPEN',
      'No campaign is published yet, so applications cannot be sent.',
    );

  // 3. the body as a whole, and the position
  if (!form) throw invalidBody('Send the application form as multipart/form-data.');
  const positionId = part(form, 'positionId');
  const position = positionOf(S, positionId);
  if (!positionId) throw validation([{ field: 'positionId', message: 'Choose a position.' }]);
  if (!position)
    throw validation([
      { field: 'positionId', message: `${positionId} is not a position of this campaign.` },
    ]);

  // 4. a second try for the same position always leads to the existing application
  const existing = S.applications.find((a) => a.userId === user.id && a.positionId === positionId);
  if (existing) {
    throw conflict(
      'DUPLICATE_APPLICATION',
      `You have already applied for ${position.title} in this campaign.`,
      [],
      [
        issue(
          'EXISTING_APPLICATION',
          `Application ${existing.id} is your application for ${position.title}.`,
          [existing.id],
        ),
      ],
    );
  }

  // 5. the application period, against the effective instants of the published campaign
  const state = applicationState(S, clock);
  if (state === 'upcoming')
    throw conflict(
      'CAMPAIGN_NOT_OPEN',
      `Applications for this campaign open at ${startOfDay(S.campaign.published.opensOn)}.`,
    );
  if (state === 'closed')
    throw conflict(
      'CAMPAIGN_CLOSED',
      `Applications for this campaign closed at ${S.campaign.closesAt}.`,
    );

  // 6. the other parts, all reported together
  const f = new Fields();
  const email = part(form, 'email');
  if (!email) f.add('email', 'Enter your e-mail address.');
  else if (!isStorageText(email)) f.add('email', INVALID_TEXT);
  else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(email))
    f.add('email', 'Enter an e-mail address of the form name@domain.tld, without spaces.');

  const phone = part(form, 'phone');
  if (!/^\+?\d{9,15}$/.test(phone))
    f.add('phone', 'Enter a phone number of 9 to 15 digits, with an optional leading +.');

  const motivation = part(form, 'motivation');
  const words = wordCount(motivation);
  if (!words) f.add('motivation', 'Write your motivation statement.');
  else if (!isStorageText(motivation)) f.add('motivation', INVALID_TEXT);
  else if (words > 300)
    f.add('motivation', `The motivation statement has ${words} words; the limit is 300.`);

  const windows = S.campaign.published.availabilityWindows;
  const sent = [
    ...new Set(
      (form.texts.get('availabilityWindowIds') || []).map((v) => v.trim()).filter(Boolean),
    ),
  ];
  const unknown = sent.find((id) => !windows.some((w) => w.id === id));
  if (unknown)
    f.add('availabilityWindowIds', `${unknown} is not an availability window of this campaign.`);
  else if (sent.length < 3)
    f.add(
      'availabilityWindowIds',
      `Choose at least 3 different availability windows; ${sent.length} ${sent.length === 1 ? 'was' : 'were'} chosen.`,
    );

  const files = form.files.get('cv') || [];
  const cv = files[0];
  if (!cv) f.add('cv', 'Attach your CV as a PDF file.');
  else if (files.length > 1) f.add('cv', 'Attach exactly one CV file.');
  else if (!cv.data.length) f.add('cv', 'The CV file is empty.');
  else if (cv.data.subarray(0, 5).toString('latin1') !== '%PDF-')
    f.add('cv', 'The CV must be a PDF file.'); // the content decides, not the declared type
  else if (cv.data.length > CV_MAX_BYTES)
    f.add('cv', `The CV is ${cv.data.length} bytes; the limit is 5 MB (${CV_MAX_BYTES} bytes).`);
  f.check();

  const a = {
    id: `A${String(S.nextApplicationNumber++).padStart(2, '0')}`,
    userId: user.id,
    positionId,
    submittedAt: clock.now(),
    fullName: user.fullName, // copied from the account, read-only in the form (PO-04)
    studentId: user.studentId,
    faculty: user.faculty,
    email,
    phone,
    motivation,
    availabilityWindowIds: windows.filter((w) => sent.includes(w.id)).map((w) => w.id), // in the order of the campaign's windows
    cvFileName: safeFileName(cv.filename),
    cvSizeBytes: cv.data.length, // the bytes of the file itself, without the multipart headers
    cv: cv.data, // staged for the transaction
    screening: { status: 'submitted', decidedAt: null, internalNote: '', message: null },
    interview: null,
    decision: null,
    decidedAt: null,
  };
  S.applications.push(a);
  return { status: 201, json: applicantView(S, a) };
}

// ---------------------------------------------------------------- CV files (PO-14)

export async function getCv({ S, user, params, readCv }) {
  const a = applicationOf(S, params.id);
  if (!a) throw noApplication(params.id);
  if (user.role === 'applicant' && a.userId !== user.id)
    throw forbidden('This CV belongs to an application you cannot open.');
  if (
    user.role === 'interviewer' &&
    !(confirmed(S) && a.interview && a.interview.interviewerId === user.id)
  ) {
    throw forbidden(
      'You can open a CV only for an interview assigned to you in the confirmed schedule.',
    );
  }
  // A header value is ASCII: other characters go into the RFC 5987 form next to a plain fallback.
  const ascii = a.cvFileName.replace(/[^\x20-\x7e]|["\\]/g, '_');
  const extended =
    ascii === a.cvFileName ? '' : `; filename*=UTF-8''${encodeURIComponent(a.cvFileName)}`;
  return {
    status: 200,
    type: 'application/pdf',
    headers: { 'Content-Disposition': `inline; filename="${ascii}"${extended}` },
    bytes: await readCv(a.storageKey),
  };
}
