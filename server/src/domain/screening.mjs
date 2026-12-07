import { core, wordCount, noApplication } from './applications.mjs';
import { applicationOf, bySubmission, confirmed, positionOf } from './store.mjs';
import { isStorageText, Fields, invalidBody, scheduleConfirmed } from './http.mjs';
import { csv } from './csv.mjs';
function executiveView(S, a) {
  return {
    ...core(S, a),
    motivationWordCount: wordCount(a.motivation),
    availabilityWindowIds: [...a.availabilityWindowIds],
    cvFileName: a.cvFileName,
    cvSizeBytes: a.cvSizeBytes,
    screening: {
      status: a.screening.status,
      decidedAt: a.screening.decidedAt,
      internalNote: a.screening.internalNote,
      message: a.screening.message,
    },
  };
}
const fold = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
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
  if (status && !STATUSES.includes(status))
    f.add('status', 'Use submitted, shortlisted or rejected.');
  const positionId = get('positionId');
  const sort = get('sort') || 'submittedAt';
  if (!SORTS.includes(sort))
    f.add('sort', 'Use submittedAt, -submittedAt, applicantName or -applicantName.');
  let page = 1;
  let pageSize = 5;
  if (paged) {
    const whole = (name) => (/^\d+$/.test(get(name)) ? Number(get(name)) : NaN);
    if (get('page')) {
      page = whole('page');
      if (!Number.isSafeInteger(page) || page < 1)
        f.add('page', 'The page must be a whole number from 1.');
    }
    if (get('pageSize')) {
      pageSize = whole('pageSize');
      if (!(pageSize >= 1 && pageSize <= 50))
        f.add('pageSize', 'The page size must be a whole number from 1 to 50.');
    }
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
      return [a.id, a.fullName, a.studentId, p.title, p.department].some((v) =>
        fold(v).includes(needle),
      );
    });
  }
  if (status) list = list.filter((a) => a.screening.status === status);
  if (positionId) list = list.filter((a) => a.positionId === positionId);
  const descending = sort.startsWith('-');
  const byName = sort.endsWith('applicantName');
  list.sort((a, b) => {
    const order = byName
      ? collator.compare(a.fullName, b.fullName) || (a.id < b.id ? -1 : 1)
      : bySubmission(a, b);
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
        return {
          id: a.id,
          applicantName: a.fullName,
          studentId: a.studentId,
          positionId: a.positionId,
          positionTitle: p.title,
          department: p.department,
          submittedAt: a.submittedAt,
          screeningStatus: a.screening.status,
        };
      }),
      pagination: {
        page,
        pageSize,
        totalItems: all.length,
        totalPages: Math.ceil(all.length / pageSize),
      },
      stats: stats(S),
    },
  };
}

export function exportApplications({ S, query, empty }) {
  const rows = matching(S, readListQuery(query, false)).map((a) => {
    const p = positionOf(S, a.positionId);
    return [
      a.id,
      a.studentId,
      a.fullName,
      p.title,
      p.department,
      a.submittedAt,
      a.screening.status,
    ]; // no internal note
  });
  return {
    status: 200,
    type: 'text/csv; charset=utf-8',
    headers: { 'Content-Disposition': 'attachment; filename="clubflow-applications.csv"' },
    bytes: csv(
      [
        'Application ID',
        'Student ID',
        'Applicant',
        'Position',
        'Department',
        'Submitted at',
        'CV screening',
      ],
      empty ? null : rows,
    ),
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
  if (
    internalNote === undefined &&
    screeningStatus === undefined &&
    screeningMessage === undefined
  ) {
    throw invalidBody('Send at least one of internalNote, screeningStatus and screeningMessage.');
  }
  const f = new Fields();
  if (
    internalNote !== undefined &&
    (!isStorageText(internalNote) || internalNote.trim().length > 1000)
  ) {
    f.add('internalNote', 'The internal note must be text of at most 1000 characters.');
  }
  if (screeningStatus !== undefined && !['shortlisted', 'rejected'].includes(screeningStatus))
    f.add('screeningStatus', 'Use shortlisted or rejected.');
  if (screeningMessage !== undefined) {
    const status = ['shortlisted', 'rejected'].includes(screeningStatus)
      ? screeningStatus
      : a.screening.status;
    if (
      screeningMessage !== null &&
      (!isStorageText(screeningMessage) || screeningMessage.trim().length > 300)
    ) {
      f.add(
        'screeningMessage',
        'The message for the applicant must be text of at most 300 characters.',
      );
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
  if (screeningMessage !== undefined && a.screening.status === 'rejected')
    a.screening.message = screeningMessage === null ? null : screeningMessage.trim() || null;
  return { status: 200, json: executiveView(S, a) };
}
