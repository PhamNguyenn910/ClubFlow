import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Link,
  Outlet,
  useLocation,
  useMatch,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { exportApplications, getApplications } from '../api/applications.js';
import { getCampaign } from '../api/campaign.js';
import { Alert } from '../components/Alert.jsx';
import { ApiErrorAlert } from '../components/ApiErrorAlert.jsx';
import { Badge } from '../components/Badge.jsx';
import { EmptyState, ErrorState, Loading } from '../components/DataStates.jsx';
import { Field } from '../components/Field.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useFocusRequest } from '../hooks/useFocusRequest.js';
import { screeningOf, windowsById } from '../utils/applicationStatus.js';
import { formatInstant } from '../utils/dates.js';
import { saveBlob } from '../utils/files.js';
import {
  DEFAULT_QUERY,
  PAGE_SIZES,
  Q_MAX,
  SORT_OPTIONS,
  STATUS_OPTIONS,
  isFiltered,
  pageNumbers,
  readReviewQuery,
  searchOf,
} from '../utils/reviewQuery.js';

/** The published campaign, for the position filter, the window times and the confirmation; null while none is published. */
async function loadCampaign(signal) {
  try {
    return await getCampaign({ signal });
  } catch (error) {
    if (error.status === 404 && error.code === 'NOT_FOUND') return null;
    throw error;
  }
}

// The five statistics of GET /api/applications, in the API's order. They count the whole campaign.
const STATS = [
  ['applications', 'Applications', 'One per position applied for'],
  ['applicants', 'Applicants', 'Different students'],
  ['submitted', 'Submitted', 'Not reviewed yet'],
  ['shortlisted', 'Shortlisted', 'Passed CV screening'],
  ['rejected', 'Rejected', 'At CV screening'],
];
/** The count of one statistic; 0 when the API's list leaves it out (an empty `stats` counts as all zero). */
function countOf(stats, key) {
  const entry = (stats || []).find((item) => item.key === key);
  return entry && Number.isFinite(entry.count) ? entry.count : 0;
}
const SEARCH_DELAY = 300; // ms after the last key press before the search is sent

/**
 * C7: the applications of the campaign with their statistics, a search, filters, an order and
 * pages, all kept in the address, and the application open in the drawer beside the list
 * (the child route :applicationId). The list stays on the screen while the drawer opens and
 * closes; only the API decides what is in it.
 */
export function ApplicationReviewPage() {
  useDocumentTitle('Application Review');
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const match = useMatch('/executive/applications/:applicationId');
  const selectedId = match ? match.params.applicationId : null;
  const query = readReviewQuery(searchParams);
  const search = searchOf(query);
  const rootRef = useRef(null);
  const focusOn = useFocusRequest(rootRef);

  // The latest query and path, for callbacks that run later (the search delay, a finished export).
  const latest = useRef(null);
  latest.current = { query, pathname: location.pathname };

  // The address always holds a valid query; anything else is corrected before the list is asked for.
  useEffect(() => {
    if (location.search !== search)
      navigate({ pathname: location.pathname, search }, { replace: true });
  }, [location.search, location.pathname, search, navigate]);

  const campaign = useApiData(loadCampaign, []);
  const list = useApiData((signal) => getApplications(query, { signal }), [search]);

  // While the same query is asked for again (after a decision), the list on the screen stays,
  // marked as updating. A new query never shows the rows of the previous one.
  const lastList = useRef(null);
  const lastStats = useRef(null);
  if (list.status === 'ready') {
    lastList.current = { search, data: list.data };
    lastStats.current = list.data.stats;
  }
  const shown =
    list.status === 'ready'
      ? list.data
      : list.status === 'loading' && lastList.current && lastList.current.search === search
        ? lastList.current.data
        : null;
  const refreshing = list.status === 'loading' && shown !== null;
  const stats = list.status === 'ready' ? list.data.stats : lastStats.current;

  /** Changes the query in the address. Any change but the page starts again from page 1. */
  const applyQuery = useCallback(
    (changes, { replace = false } = {}) => {
      const { query: current, pathname } = latest.current;
      const toFirstPage = Object.keys(changes).some((key) => key !== 'page');
      const next = { ...current, ...changes, ...(toFirstPage ? { page: 1 } : {}) };
      navigate({ pathname, search: searchOf(next) }, { replace });
    },
    [navigate],
  );

  // The search box: sent 300 ms after the last key press, or at once with Enter. An earlier
  // request still out is cancelled, and its answer is ignored if it arrives.
  const [searchText, setSearchText] = useState(query.q);
  const written = useRef(query.q); // the search text this screen last put in the address
  useEffect(() => {
    if (query.q !== written.current) {
      // changed by Back, Forward or a link: the box follows
      written.current = query.q;
      setSearchText(query.q);
    }
  }, [query.q]);
  const sendSearch = useCallback(
    (text) => {
      const q = text.slice(0, Q_MAX);
      if (q === latest.current.query.q) return;
      written.current = q;
      applyQuery({ q }, { replace: true });
    },
    [applyQuery],
  );
  useEffect(() => {
    if (searchText === written.current) return undefined;
    const timer = setTimeout(() => sendSearch(searchText), SEARCH_DELAY);
    return () => clearTimeout(timer);
  }, [searchText, sendSearch]);

  // A page past the last one (after a decision, or typed in the address) moves to the last page.
  const [pageNotice, setPageNotice] = useState(null); // { text, search }: shown while that query is
  // It runs when the list answers or the page changes; the rest of the query is read from `latest`.
  useEffect(() => {
    if (list.status !== 'ready') return;
    const { totalPages } = list.data.pagination;
    const { query: current } = latest.current;
    if (list.data.items.length === 0 && current.page > 1 && current.page > totalPages) {
      const last = Math.max(totalPages, 1);
      setPageNotice({
        text: `Page ${current.page} has no applications, so page ${last} is shown.`,
        search: searchOf({ ...current, page: last }),
      });
      applyQuery({ page: last }, { replace: true });
    }
  }, [list.status, list.data, query.page, applyQuery]);

  // Focus: opening the drawer moves to its heading; closing it returns to the row it came from.
  const previousSelected = useRef(selectedId);
  useEffect(() => {
    const before = previousSelected.current;
    previousSelected.current = selectedId;
    if (before === selectedId) return;
    if (selectedId) focusOn({ id: 'drawer-title' });
    else if (before) focusOn({ id: `row-${before}`, orId: 'results-title' });
  }, [selectedId, focusOn]);

  // A decision made in the drawer: the list and the statistics are read again with the same query.
  const [lastDecision, setLastDecision] = useState(null); // { id, label, search }
  const drafts = useRef(new Map()); // unsaved notes and messages, per application, for this visit
  // reload() of useApiData keeps its identity across renders, so these callbacks keep theirs too.
  const reloadList = list.reload;
  const reloadCampaign = campaign.reload;
  const onDecided = useCallback(
    (updated) => {
      setLastDecision({
        id: updated.id,
        label: screeningOf(updated.screening.status).short.toLowerCase(),
        search: latest.current ? searchOf(latest.current.query) : '',
      });
      reloadList();
    },
    [reloadList],
  );
  const reloadAll = useCallback(() => {
    reloadCampaign();
    reloadList();
  }, [reloadCampaign, reloadList]);

  // Retry: the campaign, the list and the application in the drawer are separate requests, and one
  // outage fails all of them. Every Retry of this screen asks again, once, for each one that has
  // failed. What is loaded, or is being loaded, is not asked for again.
  const campaignFailed = campaign.status === 'error';
  const listFailed = list.status === 'error';
  const retryApplication = useRef(null); // set by the drawer while its application has failed
  function retryFailed() {
    if (campaignFailed) reloadCampaign();
    if (listFailed) reloadList();
    if (retryApplication.current) retryApplication.current();
  }

  // CSV export: every matching application on all pages, in the chosen order.
  const [exporting, setExporting] = useState(false);
  const [exportResult, setExportResult] = useState(null); // { fileName, rows } | { error }
  const exportBusy = useRef(false);
  async function exportCsv() {
    if (exportBusy.current) return;
    exportBusy.current = true;
    setExporting(true);
    setExportResult(null);
    const { q, status, positionId, sort } = latest.current.query;
    try {
      const file = await exportApplications({ q, status, positionId, sort });
      const fileName = file.fileName || 'clubflow-applications.csv';
      const lines = (await file.blob.text()).split(/\r\n|\n/).filter((line) => line.trim() !== '');
      saveBlob(file.blob, fileName);
      setExportResult({ fileName, rows: Math.max(lines.length - 1, 0) });
    } catch (error) {
      setExportResult({ error });
    } finally {
      exportBusy.current = false;
      setExporting(false);
    }
  }

  const published = campaign.status === 'ready' ? campaign.data : null;
  const positions = published ? published.positions : [];
  const confirmedAt = published ? published.scheduleConfirmedAt : null;
  const filtered = isFiltered(query);
  const shortlisted = countOf(stats, 'shortlisted');
  const decisionNotice =
    lastDecision &&
    lastDecision.search === search &&
    list.status === 'ready' &&
    lastDecision.id === selectedId &&
    !list.data.items.some((item) => item.id === lastDecision.id)
      ? `${lastDecision.id} is now ${lastDecision.label} and is not on this page of the list as it is searched and filtered. It stays open beside the list.`
      : null;

  let summary = '';
  if (shown) {
    const { page, pageSize, totalItems, totalPages } = shown.pagination;
    if (totalItems === 0)
      summary = filtered
        ? 'No applications match the search and filters.'
        : 'No applications have been received.';
    else if (shown.items.length === 0)
      summary = `${totalItems} ${totalItems === 1 ? 'application matches' : 'applications match'}; page ${page} has none.`;
    else {
      const from = (page - 1) * pageSize + 1;
      summary =
        `${totalItems} ${totalItems === 1 ? 'application matches' : 'applications match'}${filtered ? ' the search and filters' : ''}. ` +
        `Showing ${from}–${from + shown.items.length - 1}, page ${page} of ${totalPages}.`;
    }
  }
  const pageLink = (page) => ({
    pathname: location.pathname,
    search: searchOf({ ...query, page }),
  });

  return (
    <div className="page-stack" ref={rootRef}>
      <PageHeader eyebrow="Step C7" title="Application Review">
        <p className="lead">
          Read each application and its CV, keep a private note, and shortlist or reject it. A
          decision is shown to the applicant of that application at once; the student&apos;s other
          applications do not change.
        </p>
      </PageHeader>

      <section className="card" aria-labelledby="stats-title">
        <h2 id="stats-title">Campaign statistics</h2>
        <p className="muted">
          All applications of the campaign, whatever the search and filters below.
        </p>
        {stats ? (
          <dl className="stats">
            {STATS.map(([key, label, note]) => (
              <div className="stat" key={key}>
                <dt>{label}</dt>
                <dd className="stat-value" data-stat={key}>
                  {countOf(stats, key)}
                </dd>
                <dd className="stat-note">{note}</dd>
              </div>
            ))}
          </dl>
        ) : list.status === 'error' ? (
          <p className="muted">The statistics could not be loaded with the list.</p>
        ) : (
          <Loading label="Loading the statistics…" />
        )}
        <div className="action-group">
          <h3>Next step</h3>
          {shortlisted >= 1 ? (
            <>
              <p className="muted">
                {shortlisted === 1 ? '1 application is' : `${shortlisted} applications are`}{' '}
                shortlisted. The schedule needs every application reviewed before it is confirmed.
              </p>
              <p>
                <Link className="btn btn-primary" to="/executive/schedule">
                  Continue to Interview Scheduling
                </Link>
              </p>
            </>
          ) : (
            <>
              <p className="muted" id="continue-note">
                Shortlist at least one application to continue to interview scheduling.
              </p>
              <div className="button-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled
                  aria-describedby="continue-note"
                >
                  Continue to Interview Scheduling
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {confirmedAt ? (
        <Alert tone="info" title="Screening is read-only">
          <p>
            The interview schedule was confirmed on {formatInstant(confirmedAt)}. Applications, CVs
            and the export can still be opened; screening decisions, notes and messages can no
            longer be changed.
          </p>
        </Alert>
      ) : null}

      <form
        className="card review-controls"
        role="search"
        aria-labelledby="controls-title"
        onSubmit={(event) => {
          event.preventDefault();
          sendSearch(searchText);
        }}
      >
        <h2 id="controls-title">Search and filters</h2>
        <div className="field-grid review-filters">
          <Field
            type="search"
            label="Search"
            name="q"
            value={searchText}
            maxLength={Q_MAX}
            autoComplete="off"
            onChange={(event) => setSearchText(event.target.value)}
            hint="Application ID, applicant name, student ID, position or department. Accents are optional."
          />
          <Field
            as="select"
            label="CV screening status"
            name="status"
            value={query.status}
            onChange={(event) => applyQuery({ status: event.target.value })}
          >
            {STATUS_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Field>
          <Field
            as="select"
            label="Position"
            name="positionId"
            value={query.positionId}
            onChange={(event) => applyQuery({ positionId: event.target.value })}
            hint={
              campaign.status === 'loading'
                ? 'Loading the positions…'
                : campaign.status === 'error'
                  ? 'The positions could not be loaded.'
                  : undefined
            }
          >
            <option value="">All positions</option>
            {positions.map((position) => (
              <option key={position.id} value={position.id}>
                {position.title} ({position.department})
              </option>
            ))}
            {query.positionId && !positions.some((position) => position.id === query.positionId) ? (
              <option value={query.positionId}>{query.positionId}</option>
            ) : null}
          </Field>
          <Field
            as="select"
            label="Sort by"
            name="sort"
            value={query.sort}
            onChange={(event) => applyQuery({ sort: event.target.value })}
          >
            {SORT_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Field>
          <Field
            as="select"
            label="Applications per page"
            name="pageSize"
            value={String(query.pageSize)}
            onChange={(event) => applyQuery({ pageSize: Number(event.target.value) })}
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Field>
        </div>
        {campaignFailed ? (
          <Alert tone="warning" title="The published campaign could not be loaded">
            <p>The position filter and the screening actions need it. {campaign.error.message}</p>
            {listFailed ? (
              <p>The list below could not be loaded either: its Retry loads both.</p>
            ) : (
              <div className="button-row">
                <button type="button" className="btn btn-secondary" onClick={retryFailed}>
                  Retry
                </button>
              </div>
            )}
          </Alert>
        ) : null}
        <div className="button-row">
          {filtered ? (
            <Link
              className="btn"
              to={{
                pathname: location.pathname,
                search: searchOf({ ...DEFAULT_QUERY, sort: query.sort, pageSize: query.pageSize }),
              }}
            >
              Clear search and filters
            </Link>
          ) : null}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={exportCsv}
            disabled={exporting}
            aria-describedby="export-note"
          >
            {exporting ? 'Exporting…' : 'Export CSV'}
          </button>
        </div>
        <p className="muted" id="export-note">
          Export CSV downloads every application that matches the search and filters, on all pages,
          in the chosen order. Internal notes are not exported.
        </p>
        {exportResult && exportResult.error ? (
          <ApiErrorAlert title="The export failed" error={exportResult.error}>
            <p>Nothing was downloaded. Export CSV tries again.</p>
          </ApiErrorAlert>
        ) : null}
        {exportResult && !exportResult.error ? (
          <Alert tone="success" title="Export downloaded">
            <p>
              {exportResult.fileName}, with{' '}
              {exportResult.rows === 1 ? '1 application' : `${exportResult.rows} applications`}.
            </p>
          </Alert>
        ) : null}
      </form>

      <div className={selectedId ? 'review-layout has-drawer' : 'review-layout'}>
        <section
          className="review-results"
          aria-labelledby="results-title"
          aria-busy={list.status === 'loading' ? 'true' : undefined}
        >
          <h2 id="results-title" tabIndex={-1}>
            Applications
          </h2>
          <p className="muted" role="status">
            {refreshing ? 'Updating the list…' : summary}
          </p>
          {pageNotice && pageNotice.search === search && list.status === 'ready' ? (
            <p className="muted">{pageNotice.text}</p>
          ) : null}
          {decisionNotice ? (
            <Alert tone="info">
              <p>{decisionNotice}</p>
            </Alert>
          ) : null}

          {!shown && list.status === 'loading' ? (
            <Loading label="Loading the applications…" />
          ) : null}
          {listFailed ? (
            <ErrorState
              title="The applications could not be loaded"
              error={list.error}
              onRetry={retryFailed}
            />
          ) : null}
          {shown && shown.pagination.totalItems === 0 ? (
            <EmptyState title={filtered ? 'No application matches' : 'No applications yet'}>
              <p>
                {filtered
                  ? 'Change the search or the filters to see other applications.'
                  : 'Applications appear here as students send them.'}
              </p>
              {filtered ? (
                <Link
                  className="btn btn-secondary"
                  to={{
                    pathname: location.pathname,
                    search: searchOf({
                      ...DEFAULT_QUERY,
                      sort: query.sort,
                      pageSize: query.pageSize,
                    }),
                  }}
                >
                  Clear search and filters
                </Link>
              ) : null}
            </EmptyState>
          ) : null}
          {shown && shown.items.length > 0 ? (
            <ol
              className={refreshing ? 'review-list is-refreshing' : 'review-list'}
              aria-labelledby="results-title"
            >
              {shown.items.map((item) => {
                const status = screeningOf(item.screeningStatus);
                const selected = item.id === selectedId;
                return (
                  <li key={item.id} className={selected ? 'review-row is-selected' : 'review-row'}>
                    <div className="review-row-head">
                      <Link
                        id={`row-${item.id}`}
                        className="review-row-link"
                        to={{
                          pathname: `/executive/applications/${encodeURIComponent(item.id)}`,
                          search,
                        }}
                        aria-current={selected ? 'true' : undefined}
                      >
                        <span className="review-row-id">{item.id}</span>
                        <span className="review-row-name">{item.applicantName}</span>
                      </Link>
                      <Badge tone={status.tone}>{status.short}</Badge>
                    </div>
                    <dl className="review-row-facts">
                      <div>
                        <dt>Student ID</dt>
                        <dd>{item.studentId}</dd>
                      </div>
                      <div>
                        <dt>Position</dt>
                        <dd>{item.positionTitle}</dd>
                      </div>
                      <div>
                        <dt>Department</dt>
                        <dd>{item.department}</dd>
                      </div>
                      <div>
                        <dt>Submitted</dt>
                        <dd>
                          <time dateTime={item.submittedAt}>{formatInstant(item.submittedAt)}</time>
                        </dd>
                      </div>
                    </dl>
                  </li>
                );
              })}
            </ol>
          ) : null}

          {shown && shown.pagination.totalPages > 1 ? (
            <nav className="pagination" aria-label="Pages of the application list">
              {query.page > 1 ? (
                <Link
                  className="btn btn-small"
                  to={pageLink(Math.min(query.page - 1, shown.pagination.totalPages))}
                  rel="prev"
                >
                  Previous page
                </Link>
              ) : null}
              <ul className="page-list">
                {pageNumbers(query.page, shown.pagination.totalPages).map((n) => (
                  <li key={n}>
                    {n === query.page ? (
                      <span className="btn btn-small page-current" aria-current="page">
                        Page {n}
                      </span>
                    ) : (
                      <Link className="btn btn-small" to={pageLink(n)}>
                        Page {n}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
              {query.page < shown.pagination.totalPages ? (
                <Link className="btn btn-small" to={pageLink(query.page + 1)} rel="next">
                  Next page
                </Link>
              ) : null}
            </nav>
          ) : null}
        </section>

        <Outlet
          context={{
            closeTo: { pathname: '/executive/applications', search },
            campaignState: campaign.status,
            retryFailed,
            retryApplication,
            confirmedAt,
            windows: windowsById(published),
            drafts: drafts.current,
            onDecided,
            reloadAll,
          }}
        />
      </div>
    </div>
  );
}
