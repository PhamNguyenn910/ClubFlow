// The list query of Application Review (docs/api/05-screening.md, GET /api/applications). It is
// kept in the address, so a reload, Back and Forward, and opening or closing the drawer keep the
// search, the filters, the order and the page. Every value is checked before it is sent.

export const STATUS_OPTIONS = [
  ['', 'All statuses'],
  ['submitted', 'Submitted'],
  ['shortlisted', 'Shortlisted'],
  ['rejected', 'Rejected'],
];
export const SORT_OPTIONS = [
  ['submittedAt', 'Submitted, oldest first'],
  ['-submittedAt', 'Submitted, newest first'],
  ['applicantName', 'Applicant name, A to Z'],
  ['-applicantName', 'Applicant name, Z to A'],
];
export const PAGE_SIZES = [5, 10, 20, 50];
export const Q_MAX = 100;
export const DEFAULT_QUERY = {
  q: '',
  status: '',
  positionId: '',
  sort: 'submittedAt',
  page: 1,
  pageSize: 5,
};
const KEYS = Object.keys(DEFAULT_QUERY);

/** The address's search parameters -> a list query in which every value is one the API accepts. */
export function readReviewQuery(params) {
  const raw = (name) => params.get(name) ?? '';
  const status = raw('status');
  const positionId = raw('positionId');
  const sort = raw('sort');
  const page = raw('page');
  const pageSize = raw('pageSize');
  return {
    q: raw('q').slice(0, Q_MAX),
    status: STATUS_OPTIONS.some(([value]) => value && value === status) ? status : '',
    positionId: /^[A-Za-z0-9_-]{1,64}$/.test(positionId) ? positionId : '',
    sort: SORT_OPTIONS.some(([value]) => value === sort) ? sort : DEFAULT_QUERY.sort,
    page: /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
    pageSize:
      /^\d+$/.test(pageSize) && PAGE_SIZES.includes(Number(pageSize))
        ? Number(pageSize)
        : DEFAULT_QUERY.pageSize,
  };
}

/** A list query -> "?status=shortlisted&page=2": defaults left out, always in the same order. */
export function searchOf(query) {
  const params = new URLSearchParams();
  for (const key of KEYS)
    if (query[key] !== DEFAULT_QUERY[key]) params.set(key, String(query[key]));
  const text = params.toString();
  return text ? `?${text}` : '';
}

/** True when the query narrows the list: a search text or a filter. The order and the page do not. */
export const isFiltered = (query) => Boolean(query.q.trim() || query.status || query.positionId);

/** The page numbers to offer: all of them when there are few, else the first, the last and those around the current one. */
export function pageNumbers(page, totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const shown = new Set(
    [1, totalPages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= totalPages),
  );
  return [...shown].sort((a, b) => a - b);
}
