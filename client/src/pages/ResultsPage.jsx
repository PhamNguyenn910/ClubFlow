import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getResults, publishResults, recordDecision } from '../api/results.js';
import { Alert } from '../components/Alert.jsx';
import { ApiErrorAlert } from '../components/ApiErrorAlert.jsx';
import { Badge } from '../components/Badge.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { EmptyState, ErrorState, Loading } from '../components/DataStates.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useFocusRequest } from '../hooks/useFocusRequest.js';
import { formatInstant } from '../utils/dates.js';
import { countResults, decisionOf } from '../utils/interviews.js';
import { ResultBlockers, ResultWarnings } from './results/ResultIssues.jsx';
import { ResultCard } from './results/ResultCard.jsx';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** C11: final decisions for the shortlisted applications, and the one publication of the results. */
export function ResultsPage() {
  useDocumentTitle('Final Results');
  const source = useApiData((signal) => getResults({ signal }), []);
  const header = (
    <PageHeader eyebrow="Step C11" title="Final Results">
      <p className="lead">
        Read each interview&apos;s outcome and assessment, record Pass or Fail for every shortlisted
        application, and publish the results of the whole campaign once. Applicants see nothing
        before publication.
      </p>
    </PageHeader>
  );
  if (source.status === 'loading')
    return (
      <>
        {header}
        <Loading label="Loading the results…" />
      </>
    );
  if (source.status === 'error')
    return (
      <>
        {header}
        <ErrorState
          title="The results could not be loaded"
          error={source.error}
          onRetry={source.reload}
        />
      </>
    );
  if (!source.data.scheduleConfirmedAt) {
    const blocker = (source.data.blockers || []).find((b) => b.code === 'SCHEDULE_NOT_CONFIRMED');
    return (
      <>
        {header}
        <EmptyState title="The interview schedule is not confirmed yet">
          <p>
            {blocker
              ? blocker.message
              : 'Final decisions open after the interview schedule is confirmed.'}{' '}
            There is nothing to decide or publish before that.
          </p>
          <Link className="btn btn-primary" to="/executive/schedule">
            Go to Interview Scheduling
          </Link>
        </EmptyState>
      </>
    );
  }
  return <ResultsWorkspace header={header} initial={source.data} onReload={source.reload} />;
}

function ResultsWorkspace({ header, initial, onReload }) {
  const rootRef = useRef(null);
  const focusOn = useFocusRequest(rootRef); // after the render, so a closing dialog does not take the focus back
  const [results, setResults] = useState(initial);
  const version = useRef(0); // grows with every change the server accepted; a reading for an older one is dropped
  // One change at a time on this screen: a decision, an outcome of a card or the publication. The
  // next one, and the publication, wait until it and the results read after it have arrived.
  const [busy, setBusy] = useState(null); // { kind: 'decision' | 'outcome' | 'publish', id, decision }
  const busyRef = useRef(false);
  const [refreshing, setRefreshingState] = useState(false);
  const refreshingRef = useRef(false);
  const setRefreshing = (value) => {
    refreshingRef.current = value;
    setRefreshingState(value);
  };
  const [refreshProblem, setRefreshProblem] = useState(null);
  const [messages, setMessages] = useState({}); // applicationId -> what its last decision did
  const [publishResult, setPublishResult] = useState(null);
  const [asking, setAsking] = useState(false);
  // Set for good once the server answers RESULTS_PUBLISHED: nothing can be changed any more.
  const [publishedElsewhere, setPublishedElsewhere] = useState(false);
  const noteRefusal = (error) => {
    if (error && error.code === 'RESULTS_PUBLISHED') setPublishedElsewhere(true);
  };

  const items = results.items || [];
  const blockers = results.blockers || [];
  const warnings = results.warnings || [];
  const published = Boolean(results.publishedAt);
  const locked = published || publishedElsewhere;
  // A confirmed schedule always has at least one interview, so a confirmed result with no item is
  // an answer without its list, not a set of decisions ready to publish.
  const complete = items.length > 0;
  const canChange = !locked && complete;
  const counts = countResults(items);
  const missingAssessments = warnings.find((w) => w.code === 'MISSING_ASSESSMENTS');

  /** Reads the results again after a change; dropped if another change was accepted meanwhile. */
  async function refresh(mine) {
    setRefreshing(true);
    try {
      const fresh = await getResults();
      if (version.current === mine) {
        setResults(fresh);
        setRefreshProblem(null);
      }
    } catch (error) {
      if (version.current === mine) setRefreshProblem(error);
    } finally {
      if (version.current === mine) setRefreshing(false);
    }
  }

  /** Takes the screen's one change; false while another change or the reading after it is out. */
  function begin(change) {
    if (busyRef.current || refreshingRef.current) return false;
    busyRef.current = true;
    setBusy(change);
    return true;
  }
  function end() {
    busyRef.current = false;
    setBusy(null);
  }

  async function decide(id, decision) {
    if (!canChange || !begin({ kind: 'decision', id, decision })) return;
    setMessages((current) => ({ ...current, [id]: null }));
    try {
      const item = await recordDecision(id, decision);
      const mine = ++version.current;
      // The answer is one result item; the blockers and warnings come from reading the results again.
      setResults((current) => ({
        ...current,
        items: current.items.map((x) => (x.applicationId === id ? item : x)),
      }));
      setMessages((current) => ({
        ...current,
        [id]: {
          title: `Decision recorded for ${id}: ${decisionOf(item.decision).label}`,
          text: 'Not visible to the applicant until the results are published.',
        },
      }));
      refresh(mine);
    } catch (error) {
      noteRefusal(error);
      setMessages((current) => ({
        ...current,
        [id]: { error, title: `The decision for ${id} was not recorded` },
      }));
    } finally {
      end();
      focusOn({ id: `result-message-${id}` });
    }
  }
  /** An outcome answer is an interview object, not a result item: the results are read again instead. */
  function outcomeRecorded() {
    const mine = ++version.current;
    refresh(mine);
  }

  async function publish() {
    // Checked again here, not only when the button was pressed: the screen may have changed since.
    // The server still decides.
    if (publishBlockedBy !== null || refreshingRef.current || !begin({ kind: 'publish' })) {
      setAsking(false);
      return;
    }
    setPublishResult(null);
    try {
      const answer = await publishResults();
      version.current += 1;
      setResults(answer);
      setRefreshing(false);
      setPublishResult({ answer });
    } catch (error) {
      noteRefusal(error);
      setPublishResult({ error });
    } finally {
      end();
      setAsking(false);
      focusOn({ id: 'publish-message' });
    }
  }

  let publishBlockedBy = null;
  if (published) publishBlockedBy = 'The results are published.';
  else if (publishedElsewhere)
    publishBlockedBy =
      'The server says the results are already published. Load the latest results.';
  else if (!complete) publishBlockedBy = 'The answer lists no result to publish (see above).';
  else if (refreshProblem)
    publishBlockedBy =
      'The results could not be read again after your last change. Load the latest results first.';
  else if (refreshing || busy)
    publishBlockedBy = 'Wait until the current change and the updated results have arrived.';
  else if (blockers.length)
    publishBlockedBy = `${plural(blockers.length, 'blocker stops', 'blockers stop')} publication; each is listed under “Before publishing” with where to deal with it.`;

  return (
    <div className="page-stack" ref={rootRef}>
      {header}
      {!complete ? (
        <EmptyState title="No results to decide in this answer">
          <p>
            The schedule is confirmed, but the server&apos;s answer lists no result item. With
            nothing listed, the counts below are 0, and nothing can be decided or published from
            this answer.
          </p>
          <div className="button-row">
            <button type="button" className="btn btn-secondary" onClick={onReload}>
              Load the results again
            </button>
          </div>
        </EmptyState>
      ) : null}
      {publishedElsewhere && !published ? (
        <Alert tone="warning" title="The results were published in the meantime">
          <p>
            Another session published the final results, so they are read-only now: nothing more can
            be decided or recorded here. What this screen shows is what it loaded earlier.
          </p>
          <div className="button-row">
            <button type="button" className="btn btn-primary" onClick={onReload}>
              Load the published results
            </button>
          </div>
        </Alert>
      ) : null}
      {refreshProblem ? (
        <Alert tone="warning" title="The results could not be read again">
          <p>
            Your last change was recorded, but the updated results did not arrive (
            {refreshProblem.message}). The statistics and blockers below may be out of date.
          </p>
          <div className="button-row">
            <button type="button" className="btn btn-secondary" onClick={onReload}>
              Load the latest results
            </button>
          </div>
        </Alert>
      ) : null}

      <section className="card" aria-labelledby="counts-title">
        <h2 id="counts-title">
          Statistics{refreshing ? ' (updating…)' : refreshProblem ? ' (may be out of date)' : ''}
        </h2>
        <h3>Final decisions</h3>
        <dl className="stats schedule-stats">
          <div className="stat">
            <dt>Applications</dt>
            <dd className="stat-value" data-stat="total">
              {counts.total}
            </dd>
            <dd className="stat-note">Shortlisted, with an interview</dd>
          </div>
          <div className="stat">
            <dt>Decided</dt>
            <dd className="stat-value" data-stat="decided">
              {counts.decided}
            </dd>
            <dd className="stat-note">Pass or Fail recorded</dd>
          </div>
          <div className="stat">
            <dt>Undecided</dt>
            <dd className="stat-value" data-stat="undecided">
              {counts.undecided}
            </dd>
            <dd className="stat-note">No decision yet</dd>
          </div>
          <div className="stat">
            <dt>Pass</dt>
            <dd className="stat-value" data-stat="pass">
              {counts.pass}
            </dd>
            <dd className="stat-note">Final decision</dd>
          </div>
          <div className="stat">
            <dt>Fail</dt>
            <dd className="stat-value" data-stat="fail">
              {counts.fail}
            </dd>
            <dd className="stat-note">Final decision</dd>
          </div>
        </dl>
        <p className="muted" id="decision-sum">
          {counts.decided} decided + {counts.undecided} undecided = {counts.total}; {counts.pass}{' '}
          pass + {counts.fail} fail = {counts.decided} decided.
        </p>
        <h3>Interview outcomes</h3>
        <dl className="stats schedule-stats">
          <div className="stat">
            <dt>Outcome pending</dt>
            <dd className="stat-value" data-stat="pending">
              {counts.pending}
            </dd>
            <dd className="stat-note">Nothing recorded yet</dd>
          </div>
          <div className="stat">
            <dt>Completed, assessed</dt>
            <dd className="stat-value" data-stat="assessed">
              {counts.assessed}
            </dd>
            <dd className="stat-note">With an assessment</dd>
          </div>
          <div className="stat">
            <dt>Completed, no assessment</dt>
            <dd className="stat-value" data-stat="missing">
              {counts.missing}
            </dd>
            <dd className="stat-note">A warning only</dd>
          </div>
          <div className="stat">
            <dt>No-show</dt>
            <dd className="stat-value" data-stat="absent">
              {counts.absent}
            </dd>
            <dd className="stat-note">Applicant absent</dd>
          </div>
        </dl>
      </section>

      {!locked ? (
        <section className="card" aria-labelledby="blockers-title">
          <h2 id="blockers-title">Before publishing</h2>
          {refreshProblem ? (
            <p className="muted" id="blockers-out-of-date">
              These come from the last reading of the results that arrived. The results could not be
              read again after your last change, so they may be out of date, and nothing can be
              published until the latest results are loaded.
            </p>
          ) : null}
          {!complete ? (
            <p className="muted">
              The answer lists no blockers and no warnings, so nothing here says what would stop
              publication.
            </p>
          ) : null}
          {complete && blockers.length === 0 ? <p>Nothing blocks publication.</p> : null}
          {complete && blockers.length ? (
            <>
              <p className="muted">
                What stops publication now, as the server worked it out. Nothing is recorded for
                you.
              </p>
              <ResultBlockers blockers={blockers} actions={canChange} />
            </>
          ) : null}
          {warnings.length ? (
            <>
              <h3>Warnings</h3>
              <ResultWarnings warnings={warnings} />
            </>
          ) : null}
        </section>
      ) : null}

      <section className="card schedule-results" aria-labelledby="results-title">
        <h2 id="results-title">Applications awaiting a final decision</h2>
        <p className="muted">
          One card per shortlisted application of the confirmed schedule, by application id. A
          student with two applications has two cards, decided apart. Applications rejected at CV
          screening take no final decision and are not listed.
        </p>
        {items.length === 0 ? (
          <EmptyState title="No result items were returned">
            <p>Load the results again.</p>
          </EmptyState>
        ) : (
          <ol className="schedule-list">
            {items.map((item) => (
              <ResultCard
                key={item.applicationId}
                item={item}
                canChange={canChange}
                published={published}
                publishedElsewhere={publishedElsewhere}
                disabled={busy !== null || refreshing}
                busy={busy}
                message={messages[item.applicationId]}
                onDecide={decide}
                onOutcome={outcomeRecorded}
                onRefused={noteRefusal}
                beginOutcome={() => canChange && begin({ kind: 'outcome', id: item.applicationId })}
                endOutcome={end}
              />
            ))}
          </ol>
        )}
      </section>

      <section className="card" aria-labelledby="publish-title">
        <h2 id="publish-title">Publish Results</h2>
        <div className="badge-row" id="results-state">
          <Badge tone={published ? 'success' : 'warning'}>
            {published ? 'Published' : 'Not published'}
          </Badge>
          {publishedElsewhere && !published ? (
            <Badge tone="warning">Published elsewhere: this view is out of date</Badge>
          ) : null}
        </div>
        <dl className="facts">
          <div>
            <dt>Schedule confirmed</dt>
            <dd>
              <time dateTime={results.scheduleConfirmedAt}>
                {formatInstant(results.scheduleConfirmedAt)}
              </time>
            </dd>
          </div>
          <div>
            <dt>Results published</dt>
            <dd>
              {published ? (
                <time dateTime={results.publishedAt}>{formatInstant(results.publishedAt)}</time>
              ) : (
                'Not yet'
              )}
            </dd>
          </div>
          <div>
            <dt>Pass</dt>
            <dd>
              {counts.pass} of {counts.total}
            </dd>
          </div>
          <div>
            <dt>Fail</dt>
            <dd>
              {counts.fail} of {counts.total}
            </dd>
          </div>
        </dl>
        {published ? (
          <p>
            The results were published once, for the whole campaign. Every applicant with a final
            decision sees it on that application and has received an in-app notification for it.
            Decisions, outcomes and assessments are read-only.
          </p>
        ) : (
          <>
            <p className="muted">
              Publication happens once, for the whole campaign: every applicant with a decided
              application then sees the result and receives an in-app notification. Decisions,
              outcomes and assessments become read-only. Missing assessments are a warning and do
              not stop it.
            </p>
            <p className="muted" id="publish-note">
              {publishBlockedBy ||
                'Every application has a decision and every interview an outcome: the results can be published.'}
            </p>
            <div className="button-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (publishBlockedBy === null && !busyRef.current) setAsking(true);
                }}
                disabled={publishBlockedBy !== null}
                aria-describedby="publish-note"
              >
                {busy && busy.kind === 'publish' ? 'Publishing…' : 'Publish Results'}
              </button>
            </div>
          </>
        )}
        <div data-message tabIndex={-1} className="message-region" id="publish-message">
          {publishResult &&
          publishResult.error &&
          publishResult.error.code === 'PUBLICATION_BLOCKED' ? (
            <Alert tone="danger" title="The results were not published: something blocks it now">
              <p>{publishResult.error.message}</p>
              <p>
                The server checked again and found what this screen did not show yet. Nothing was
                published.
              </p>
              <ResultBlockers blockers={publishResult.error.details || []} actions={false} />
              <div className="button-row">
                <button type="button" className="btn btn-secondary" onClick={onReload}>
                  Load the latest results
                </button>
              </div>
            </Alert>
          ) : null}
          {publishResult &&
          publishResult.error &&
          publishResult.error.code !== 'PUBLICATION_BLOCKED' ? (
            <ApiErrorAlert title="The results were not published" error={publishResult.error}>
              <p>Nothing was published from this screen.</p>
              <div className="button-row">
                <button type="button" className="btn btn-secondary" onClick={onReload}>
                  Load the latest results
                </button>
              </div>
            </ApiErrorAlert>
          ) : null}
          {publishResult && publishResult.answer ? (
            <Alert tone="success" title="Results published">
              <p>
                Published at {formatInstant(publishResult.answer.publishedAt)}:{' '}
                {plural(
                  countResults(publishResult.answer.items || []).total,
                  'application',
                  'applications',
                )}
                , {countResults(publishResult.answer.items || []).pass} pass and{' '}
                {countResults(publishResult.answer.items || []).fail} fail. The server created an
                in-app notification for each applicant with a final decision.
              </p>
            </Alert>
          ) : null}
        </div>
      </section>

      <ConfirmDialog
        open={asking}
        title="Publish the final results?"
        confirmLabel={busy && busy.kind === 'publish' ? 'Publishing…' : 'Publish Results'}
        busy={busy !== null}
        onConfirm={publish}
        onCancel={() => setAsking(false)}
      >
        <p>
          {plural(counts.total, 'application', 'applications')}: {counts.pass} pass, {counts.fail}{' '}
          fail.
        </p>
        {missingAssessments ? (
          <p>
            Warning: {missingAssessments.message} ({(missingAssessments.ids || []).join(', ')})
          </p>
        ) : (
          <p>Every completed interview has an assessment.</p>
        )}
        <p>
          Each applicant then sees the final result on that application and receives an in-app
          notification. Decisions, outcomes and assessments become read-only.
        </p>
        <p>
          The results are published once, for the whole campaign; this cannot be undone or repeated.
        </p>
      </ConfirmDialog>
    </div>
  );
}
