// docs/api/04-applications.md (the applicant's side, CV files) and 05-screening.md (the
// Executive's review, the application list and its CSV export).
import { startOfDay } from './clock.mjs';
import { applicationState } from './campaign.mjs';
import { Fields, conflict, forbidden, invalidBody, issue, notFound, parseMultipart, scheduleConfirmed, validation } from './http.mjs';
import { csv } from './schedule.mjs';
import { applicationOf, bySubmission, confirmed, positionOf, roomOf, userOf } from './store.mjs';

export const CV_MAX_BYTES = 5 * 1024 * 1024;
const noApplication = (id) => notFound(`There is no application ${id}.`);
/** Words as the form counts them: the trimmed text split on whitespace (PO-05). */
const wordCount = (text) => (text.trim() ? text.trim().split(/\s+/u).length : 0);

// ---------------------------------------------------------------- views

/** The part shared by the applicant view and the Executive's detail: `id` … `cvSizeBytes`. */
function core(S, a) {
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

/** What the review drawer shows. The only answer that carries the internal note. */
function executiveView(S, a) {
  return {
    ...core(S, a),
    motivationWordCount: wordCount(a.motivation),
    availabilityWindowIds: [...a.availabilityWindowIds],
    cvFileName: a.cvFileName,
    cvSizeBytes: a.cvSizeBytes,
    screening: { status: a.screening.status, decidedAt: a.screening.decidedAt, internalNote: a.screening.internalNote, message: a.screening.message },
  };
}

// ---------------------------------------------------------------- the applicant's side

export function listMine({ S, user }) {
  return { status: 200, json: { items: S.applications.filter((a) => a.userId === user.id).sort(bySubmission).map((a) => applicantView(S, a)) } };
}

export function getMine({ S, user, params }) {
  const a = applicationOf(S, params.id);
  if (!a) throw noApplication(params.id);
  if (a.userId !== user.id) throw forbidden('This application belongs to another applicant.');
  return { status: 200, json: applicantView(S, a) };
}

/** The first value of a text part, trimmed; '' when the part is missing or empty. */
const part = (form, name) => (form.texts.get(name)?.[0] ?? '').trim();

/** Keeps the file's own name: no folders, no control characters, at most 120 characters. */
function safeFileName(name) {
  const base = String(name || '').split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return base.slice(-120) || 'cv.pdf';
}

export function submit({ S, clock, user, body, contentType }) {
  // 2. no campaign published
  if (!S.campaign.published) throw conflict('CAMPAIGN_NOT_OPEN', 'No campaign is published yet, so applications cannot be sent.');

  // 3. the body as a whole, and the position
  if (body.tooLarge) throw invalidBody('The request is too large. A CV may be at most 5 MB.');
  const form = parseMultipart(body.buffer, contentType);
  if (!form) throw invalidBody('Send the application form as multipart/form-data.');
  const positionId = part(form, 'positionId');
  const position = positionOf(S, positionId);
  if (!positionId) throw validation([{ field: 'positionId', message: 'Choose a position.' }]);
  if (!position) throw validation([{ field: 'positionId', message: `${positionId} is not a position of this campaign.` }]);

  // 4. a second try for the same position always leads to the existing application
  const existing = S.applications.find((a) => a.userId === user.id && a.positionId === positionId);
  if (existing) {
    throw conflict('DUPLICATE_APPLICATION', `You have already applied for ${position.title} in this campaign.`, [], [
      issue('EXISTING_APPLICATION', `Application ${existing.id} is your application for ${position.title}.`, [existing.id]),
    ]);
  }

  // 5. the application period, against the effective instants of the published campaign
  const state = applicationState(S, clock);
  if (state === 'upcoming') throw conflict('CAMPAIGN_NOT_OPEN', `Applications for this campaign open at ${startOfDay(S.campaign.published.opensOn)}.`);
  if (state === 'closed') throw conflict('CAMPAIGN_CLOSED', `Applications for this campaign closed at ${S.campaign.closesAt}.`);

  // 6. the other parts, all reported together
  const f = new Fields();
  const email = part(form, 'email');
  if (!email) f.add('email', 'Enter your e-mail address.');
  else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(email)) f.add('email', 'Enter an e-mail address of the form name@domain.tld, without spaces.');

  const phone = part(form, 'phone');
  if (!/^\+?\d{9,15}$/.test(phone)) f.add('phone', 'Enter a phone number of 9 to 15 digits, with an optional leading +.');

  const motivation = part(form, 'motivation');
  const words = wordCount(motivation);
  if (!words) f.add('motivation', 'Write your motivation statement.');
  else if (words > 300) f.add('motivation', `The motivation statement has ${words} words; the limit is 300.`);

  const windows = S.campaign.published.availabilityWindows;
  const sent = [...new Set((form.texts.get('availabilityWindowIds') || []).map((v) => v.trim()).filter(Boolean))];
  const unknown = sent.find((id) => !windows.some((w) => w.id === id));
  if (unknown) f.add('availabilityWindowIds', `${unknown} is not an availability window of this campaign.`);
  else if (sent.length < 3) f.add('availabilityWindowIds', `Choose at least 3 different availability windows; ${sent.length} ${sent.length === 1 ? 'was' : 'were'} chosen.`);

  const files = form.files.get('cv') || [];
  const cv = files[0];
  if (!cv) f.add('cv', 'Attach your CV as a PDF file.');
  else if (files.length > 1) f.add('cv', 'Attach exactly one CV file.');
  else if (!cv.data.length) f.add('cv', 'The CV file is empty.');
  else if (cv.data.subarray(0, 5).toString('latin1') !== '%PDF-') f.add('cv', 'The CV must be a PDF file.'); // the content decides, not the declared type
  else if (cv.data.length > CV_MAX_BYTES) f.add('cv', `The CV is ${cv.data.length} bytes; the limit is 5 MB (${CV_MAX_BYTES} bytes).`);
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
    cv: cv.data, // kept in memory only
    screening: { status: 'submitted', decidedAt: null, internalNote: '', message: null },
    interview: null,
    decision: null,
    decidedAt: null,
  };
  S.applications.push(a);
  return { status: 201, json: applicantView(S, a) };
}

// ---------------------------------------------------------------- CV files (PO-14)

/** A small valid one-page PDF, for an upload that is not a complete PDF document. */
function placeholderPdf(a) {
  const text = [`CV of application ${a.id}`, `File: ${a.cvFileName.replace(/[^\x20-\x7e]/g, '?')} (${a.cvSizeBytes} bytes)`,
    'The uploaded file is not a complete PDF document, so the mock shows this page instead.'];
  const escape = (s) => s.replace(/[\\()]/g, '\\$&');
  const stream = `BT /F1 12 Tf 56 760 Td 16 TL ${text.map((t) => `(${escape(t)}) Tj T*`).join(' ')} ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((o, i) => { const at = pdf.length; pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; return at; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

export function getCv({ S, user, params }) {
  const a = applicationOf(S, params.id);
  if (!a) throw noApplication(params.id);
  if (user.role === 'applicant' && a.userId !== user.id) throw forbidden('This CV belongs to an application you cannot open.');
  if (user.role === 'interviewer' && !(confirmed(S) && a.interview && a.interview.interviewerId === user.id)) {
    throw forbidden('You can open a CV only for an interview assigned to you in the confirmed schedule.');
  }
  // A PDF document ends with %%EOF. An upload that only starts like a PDF (a test file padded to a
  // size, for instance) passes the form's check but is nothing a viewer can open: the contract
  // lets the mock answer a small valid page for it instead of the uploaded bytes.
  const complete = a.cv.subarray(Math.max(0, a.cv.length - 1024)).includes('%%EOF');
  // A header value is ASCII: other characters go into the RFC 5987 form next to a plain fallback.
  const ascii = a.cvFileName.replace(/[^\x20-\x7e]|["\\]/g, '_');
  const extended = ascii === a.cvFileName ? '' : `; filename*=UTF-8''${encodeURIComponent(a.cvFileName)}`;
  return {
    status: 200,
    type: 'application/pdf',
    headers: { 'Content-Disposition': `inline; filename="${ascii}"${extended}` },
    bytes: complete ? a.cv : placeholderPdf(a),
  };
}

// ---------------------------------------------------------------- the Executive's list

const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim();
const collator = new Intl.Collator('vi');
const STATUSES = ['submitted', 'shortlisted', 'rejected'];
const SORTS = ['submittedAt', '-submittedAt', 'applicantName', '-applicantName'];

/** Reads and checks the query of the list and of its export. A parameter left out or empty has its default. */
function readListQuery(query, paged) {
  const f = new Fields();
  const get = (name) => (query.get(name) ?? '').trim();
  const q = get('q');
  if (q.length > 100) f.add('q', 'The search text must be at most 100 characters.');
  const status = get('status');
  if (status && !STATUSES.includes(status)) f.add('status', 'Use submitted, shortlisted or rejected.');
  const positionId = get('positionId');
  const sort = get('sort') || 'submittedAt';
  if (!SORTS.includes(sort)) f.add('sort', 'Use submittedAt, -submittedAt, applicantName or -applicantName.');
  let page = 1;
  let pageSize = 5;
  if (paged) {
    const whole = (name) => (/^\d+$/.test(get(name)) ? Number(get(name)) : NaN);
    if (get('page')) { page = whole('page'); if (!(page >= 1)) f.add('page', 'The page must be a whole number from 1.'); }
    if (get('pageSize')) { pageSize = whole('pageSize'); if (!(pageSize >= 1 && pageSize <= 50)) f.add('pageSize', 'The page size must be a whole number from 1 to 50.'); }
  }
  f.check();
  return { q, status, positionId, sort, page, pageSize };
}

/** Every application that matches the filters, in the requested order. */
function matching(S, { q, status, positionId, sort }) {
  let list = [...S.applications];
  if (q) {
    const needle = fold(q);
    list = list.filter((a) => {
      const p = positionOf(S, a.positionId);
      return [a.id, a.fullName, a.studentId, p.title, p.department].some((v) => fold(v).includes(needle));
    });
  }
  if (status) list = list.filter((a) => a.screening.status === status);
  if (positionId) list = list.filter((a) => a.positionId === positionId);
  const descending = sort.startsWith('-');
  const byName = sort.endsWith('applicantName');
  list.sort((a, b) => {
    const order = byName ? collator.compare(a.fullName, b.fullName) || (a.id < b.id ? -1 : 1) : bySubmission(a, b);
    return descending ? -order : order;
  });
  return list;
}

/** The statistics of the whole campaign, whatever the filters. */
function stats(S) {
  const count = (status) => S.applications.filter((a) => a.screening.status === status).length;
  return [
    { key: 'applications', count: S.applications.length },
    { key: 'applicants', count: new Set(S.applications.map((a) => a.userId)).size },
    { key: 'submitted', count: count('submitted') },
    { key: 'shortlisted', count: count('shortlisted') },
    { key: 'rejected', count: count('rejected') },
  ];
}

export function list({ S, query }) {
  const filters = readListQuery(query, true);
  const all = matching(S, filters);
  const { page, pageSize } = filters;
  return {
    status: 200,
    json: {
      items: all.slice((page - 1) * pageSize, page * pageSize).map((a) => {
        const p = positionOf(S, a.positionId);
        return { id: a.id, applicantName: a.fullName, studentId: a.studentId, positionId: a.positionId, positionTitle: p.title, department: p.department, submittedAt: a.submittedAt, screeningStatus: a.screening.status };
      }),
      pagination: { page, pageSize, totalItems: all.length, totalPages: Math.ceil(all.length / pageSize) },
      stats: stats(S),
    },
  };
}

export function exportApplications({ S, query, empty }) {
  const rows = matching(S, readListQuery(query, false)).map((a) => {
    const p = positionOf(S, a.positionId);
    return [a.id, a.studentId, a.fullName, p.title, p.department, a.submittedAt, a.screening.status]; // no internal note
  });
  return {
    status: 200,
    type: 'text/csv; charset=utf-8',
    headers: { 'Content-Disposition': 'attachment; filename="clubflow-applications.csv"' },
    bytes: csv(['Application ID', 'Student ID', 'Applicant', 'Position', 'Department', 'Submitted at', 'CV screening'], empty ? null : rows),
  };
}

// ---------------------------------------------------------------- the Executive's review

export function getOne({ S, params }) {
  const a = applicationOf(S, params.id);
  if (!a) throw noApplication(params.id);
  return { status: 200, json: executiveView(S, a) };
}

/** Saves the internal note, records Shortlist Candidate or Reject, or both. Only this application changes. */
export function patch({ S, clock, params, json }) {
  const a = applicationOf(S, params.id);
  if (!a) throw noApplication(params.id);
  if (confirmed(S)) throw scheduleConfirmed();
  const body = json();
  const { internalNote, screeningStatus, screeningMessage } = body;
  if (internalNote === undefined && screeningStatus === undefined && screeningMessage === undefined) {
    throw invalidBody('Send at least one of internalNote, screeningStatus and screeningMessage.');
  }
  const f = new Fields();
  if (internalNote !== undefined && (typeof internalNote !== 'string' || internalNote.trim().length > 1000)) {
    f.add('internalNote', 'The internal note must be text of at most 1000 characters.');
  }
  if (screeningStatus !== undefined && !['shortlisted', 'rejected'].includes(screeningStatus)) f.add('screeningStatus', 'Use shortlisted or rejected.');
  if (screeningMessage !== undefined) {
    const status = ['shortlisted', 'rejected'].includes(screeningStatus) ? screeningStatus : a.screening.status;
    if (screeningMessage !== null && (typeof screeningMessage !== 'string' || screeningMessage.trim().length > 300)) {
      f.add('screeningMessage', 'The message for the applicant must be text of at most 300 characters.');
    } else if (screeningMessage !== null && screeningMessage.trim() && status !== 'rejected') {
      f.add('screeningMessage', 'A message for the applicant is saved only with a rejection.');
    }
  }
  f.check();

  if (internalNote !== undefined) a.screening.internalNote = internalNote.trim();
  if (screeningStatus !== undefined) {
    // Recording a decision shows it to the applicant at once (provisional team decision).
    a.screening.status = screeningStatus;
    a.screening.decidedAt = clock.now();
    if (screeningStatus === 'shortlisted') a.screening.message = null;
    else if (S.schedule.assignments[a.id]) {
      delete S.schedule.assignments[a.id]; // no longer shortlisted: its assignment leaves the draft
      S.schedule.savedAt = clock.now();
    }
  }
  if (screeningMessage !== undefined && a.screening.status === 'rejected') a.screening.message = screeningMessage === null ? null : screeningMessage.trim() || null;
  return { status: 200, json: executiveView(S, a) };
}
