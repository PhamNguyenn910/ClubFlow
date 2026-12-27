import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCampaign } from '../api/campaign.js';
import { getInterview, recordOutcome } from '../api/interviews.js';
import { Alert } from '../components/Alert.jsx';
import { AssessmentView } from '../components/AssessmentView.jsx';
import { Badge } from '../components/Badge.jsx';
import { CvViewer } from '../components/CvViewer.jsx';
import { EmptyState, ErrorState, Loading } from '../components/DataStates.jsx';
import { OutcomeControls } from '../components/OutcomeControls.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useFocusRequest } from '../hooks/useFocusRequest.js';
import { formatDate } from '../utils/dates.js';
import { ASSESSMENT_CASES, assessmentCaseOf, outcomeOf } from '../utils/interviews.js';
import { AssessmentForm } from './interviews/AssessmentForm.jsx';

/**
 * Whether the final results are published (`resultsPublishedAt`) is the one fact the interview
 * object does not carry: it is read from the published campaign, a request of its own. When it
 * fails the interview is still shown, and its Retry asks for the campaign again, not for the
 * interview. The CV is requested only once the interview itself has been returned, so a refused
 * interview never leads to a request for its CV.
 */
function useResultsStatus(applicationId) {
  const campaign = useApiData((signal) => getCampaign({ signal }), [applicationId]);
  // The last answer for this interview: kept while the campaign is asked for again, so the
  // interview stays on the screen with what was known, instead of going back to "Loading".
  const [last, setLast] = useState({ applicationId: null, campaign: null, problem: null });
  useEffect(() => {
    if (campaign.status === 'ready')
      setLast({ applicationId, campaign: campaign.data, problem: null });
    else if (campaign.status === 'error')
      setLast({ applicationId, campaign: null, problem: campaign.error });
  }, [applicationId, campaign.status, campaign.data, campaign.error]);
  const answered = last.applicationId === applicationId;
  const reloadCampaign = campaign.reload;
  return {
    answered, // false only before the first answer for this interview
    campaign: answered ? last.campaign : null,
    problem: answered ? last.problem : null,
    checking: campaign.status === 'loading',
    failed: campaign.status === 'error' ? campaign.error : null,
    /** Asks again and keeps what was known meanwhile: the Retry of a failed check. */
    retry: reloadCampaign,
    /** Asks again and waits for the answer: used when the whole interview is loaded again. */
    reloadFresh: () => {
      setLast({ applicationId: null, campaign: null, problem: null });
      reloadCampaign();
    },
  };
}

const back = (
  <p>
    <Link className="link-standalone" to="/interviewer/interviews">
      All my interviews
    </Link>
  </p>
);

/** C10: an assigned interview with the applicant's statement and CV, the assessment and the outcome. */
export function InterviewPage() {
  const { applicationId } = useParams();
  const source = useApiData((signal) => getInterview(applicationId, { signal }), [applicationId]);
  const results = useResultsStatus(applicationId);
  const interview = source.status === 'ready' ? source.data : null;
  useDocumentTitle(interview ? `Interview ${interview.applicationId}` : 'Interview');

  // One action for everything that failed beside the interview: the campaign, the CV, or both,
  // each asked for once. A second press before the screen has changed sends nothing again.
  const retryCv = useRef(null); // the CV viewer's own reload, while its request has failed
  const retriedFor = useRef(null);
  const { failed: campaignFailed, retry: retryCampaign, reloadFresh } = results;
  const retryFailed = () => {
    if (campaignFailed && retriedFor.current !== campaignFailed) {
      retriedFor.current = campaignFailed;
      retryCampaign();
    }
    if (retryCv.current) {
      const reloadCv = retryCv.current;
      retryCv.current = null;
      reloadCv();
    }
  };
  const reloadSource = source.reload;
  const reloadAll = () => {
    reloadSource();
    reloadFresh();
  };

  if (source.status === 'loading' || (source.status === 'ready' && !results.answered)) {
    return (
      <>
        <PageHeader eyebrow="Step C10" title="Interview" />
        <Loading label={`Loading the interview of ${applicationId}…`} />
      </>
    );
  }
  if (source.status === 'error') {
    const { error } = source;
    if (error.status === 403 || error.status === 404) {
      return (
        <>
          <PageHeader
            eyebrow="Step C10"
            title={error.status === 403 ? 'This interview is not yours' : 'Interview not found'}
          />
          <EmptyState
            title={
              error.status === 403
                ? `Application ${applicationId} is interviewed by someone else`
                : `There is no confirmed interview for ${applicationId}`
            }
          >
            <p>
              {error.status === 403
                ? 'You can open only the interviews assigned to you, and their CVs.'
                : 'Interviews exist for the applications of the confirmed schedule only.'}
            </p>
          </EmptyState>
          {back}
        </>
      );
    }
    return (
      <>
        <PageHeader eyebrow="Step C10" title="Interview" />
        <ErrorState title="The interview could not be loaded" error={error} onRetry={reloadAll} />
        {back}
      </>
    );
  }
  return (
    <InterviewDetail
      key={applicationId}
      interview={interview}
      campaign={results.campaign}
      campaignProblem={results.problem}
      campaignChecking={results.checking}
      setInterview={source.setData}
      reload={reloadAll}
      retryFailed={retryFailed}
      retryCv={retryCv}
    />
  );
}

function InterviewDetail({
  interview,
  campaign,
  campaignProblem,
  campaignChecking,
  setInterview,
  reload,
  retryFailed,
  retryCv,
}) {
  const id = interview.applicationId;
  const rootRef = useRef(null);
  const focusOn = useFocusRequest(rootRef);
  // One change of this interview at a time: the assessment and the outcome share it, so their
  // answers can never cross. An answer that arrives after this detail is gone (another
  // interview, a reload) is not put on the screen.
  const lock = useRef(null);
  const [mutating, setMutating] = useState(null); // 'assessment' | 'outcome' while its request is out
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true; // also after React's development double mount
    return () => {
      alive.current = false;
    };
  }, []);
  const begin = (kind) => {
    if (lock.current) return false;
    lock.current = kind;
    setMutating(kind);
    return true;
  };
  const end = () => {
    lock.current = null;
    if (alive.current) setMutating(null);
  };
  const apply = (answer) => {
    if (alive.current) setInterview(answer);
  };
  const [notice, setNotice] = useState(null);
  // Set for good once the server answers RESULTS_PUBLISHED: nothing can be recorded any more.
  const [publishedElsewhere, setPublishedElsewhere] = useState(false);
  // A form refused by the server stays on the screen, closed, so what was written is not lost.
  const [formKept, setFormKept] = useState(false);
  const noteRefusal = (error) => {
    if (error && error.code === 'RESULTS_PUBLISHED') setPublishedElsewhere(true);
  };

  const outcome = outcomeOf(interview.outcome);
  const assessmentCase = assessmentCaseOf(interview);
  const caseLabel = ASSESSMENT_CASES[assessmentCase];
  const hasAssessment = assessmentCase === 'assessed';
  const statusKnown = Boolean(campaign); // whether the results are published is known only from the campaign
  const published = Boolean(campaign && campaign.resultsPublishedAt) || publishedElsewhere;
  const canRecord = statusKnown && !published && interview.finished;
  const canAssess = canRecord && !hasAssessment && interview.outcome !== 'no_show';
  const showForm = !hasAssessment && (canAssess || formKept);
  // The outcome controls were offered until the server said the results are published: they stay, locked, with the note.
  const showOutcome = canRecord || (publishedElsewhere && statusKnown && interview.finished);

  let assessmentNote = null;
  if (!hasAssessment && !canAssess) {
    if (!statusKnown)
      assessmentNote =
        'It is not known whether the final results are published, so the assessment form is not offered. Load the interview again.';
    else if (published)
      assessmentNote = 'The final results are published: no assessment can be submitted any more.';
    else if (!interview.finished)
      assessmentNote = `The interview has not ended yet on the server's clock. The assessment form opens after it ends (${formatDate(interview.date)}, ${interview.endTime}).`;
    else if (interview.outcome === 'no_show')
      assessmentNote =
        'The applicant is recorded as absent, so this interview takes no assessment. If the applicant did attend, record the outcome as completed first.';
  }
  let outcomeNote = null;
  if (!canRecord) {
    if (!statusKnown)
      outcomeNote =
        'It is not known whether the final results are published, so the outcome cannot be recorded from here. Load the interview again.';
    else if (published) outcomeNote = 'The final results are published: the outcome is read-only.';
    else if (!interview.finished)
      outcomeNote = `The outcome can be recorded after the interview ends (${formatDate(interview.date)}, ${interview.endTime}).`;
  }

  return (
    <div className="page-stack" ref={rootRef}>
      <PageHeader
        eyebrow={`Interview ${id} · ${interview.positionTitle}`}
        title={interview.applicantName}
      >
        <div className="badge-row">
          <Badge tone={outcome.tone}>{outcome.label}</Badge>
          <Badge tone={caseLabel.tone}>
            {hasAssessment
              ? 'Assessment submitted'
              : assessmentCase === 'absent'
                ? 'No assessment: absent'
                : 'No assessment yet'}
          </Badge>
          {interview.finished ? null : <Badge tone="warning">Not ended yet</Badge>}
        </div>
      </PageHeader>

      {campaignProblem ? (
        <Alert tone="warning" title="Whether the final results are published could not be checked">
          <p>
            The published campaign could not be loaded ({campaignProblem.message}), so nothing can
            be recorded until it is known.
          </p>
          <div className="button-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={retryFailed}
              disabled={campaignChecking}
            >
              {campaignChecking ? 'Checking again…' : 'Retry'}
            </button>
          </div>
        </Alert>
      ) : null}
      {published ? (
        <Alert tone="info" title="The final results are published">
          <p>
            The assessment and the outcome of this interview are read-only. The statement and the CV
            can still be read.
          </p>
          {publishedElsewhere ? (
            <div className="button-row">
              <button type="button" className="btn btn-secondary" onClick={reload}>
                Load the current state
              </button>
            </div>
          ) : null}
        </Alert>
      ) : null}
      {notice ? (
        <div data-message tabIndex={-1} className="message-region" id="interview-message">
          <Alert tone="success" title={notice.title}>
            <p>{notice.text}</p>
          </Alert>
        </div>
      ) : null}

      <section className="card" aria-labelledby="interview-title">
        <h2 id="interview-title">The interview</h2>
        <dl className="facts">
          <div>
            <dt>Date</dt>
            <dd>
              <time dateTime={interview.date}>{formatDate(interview.date)}</time>
            </dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>
              {interview.startTime}–{interview.endTime}
            </dd>
          </div>
          <div>
            <dt>Room</dt>
            <dd>{interview.roomName}</dd>
          </div>
          <div>
            <dt>Interviewer</dt>
            <dd>{interview.interviewerName}</dd>
          </div>
          <div>
            <dt>Position</dt>
            <dd>{interview.positionTitle}</dd>
          </div>
          <div>
            <dt>Ended</dt>
            <dd>
              {interview.finished ? "Yes, on the server's clock" : "Not yet, on the server's clock"}
            </dd>
          </div>
        </dl>
        <p className="muted">All times are Vietnam time (UTC+7).</p>
      </section>

      <section className="card" aria-labelledby="applicant-title">
        <h2 id="applicant-title">Applicant</h2>
        <dl className="facts">
          <div>
            <dt>Full name</dt>
            <dd>{interview.applicantName}</dd>
          </div>
          <div>
            <dt>Student ID</dt>
            <dd>{interview.studentId}</dd>
          </div>
          <div>
            <dt>Faculty</dt>
            <dd>{interview.faculty}</dd>
          </div>
          <div>
            <dt>Application</dt>
            <dd>{id}</dd>
          </div>
        </dl>
      </section>

      <section className="card" aria-labelledby="statement-title">
        <h2 id="statement-title">Motivation statement</h2>
        <p className="prose">{interview.motivation}</p>
      </section>

      <div className="card">
        <CvViewer
          key={id}
          applicationId={id}
          fileName={interview.cvFileName}
          sizeBytes={interview.cvSizeBytes}
          headingLevel={2}
          retryRef={retryCv}
          onRetry={retryFailed}
        />
      </div>

      <section className="card" aria-labelledby="assessment-title">
        <h2 id="assessment-title">Assessment</h2>
        {hasAssessment ? <AssessmentView assessment={interview.assessment} /> : null}
        {showForm ? (
          <AssessmentForm
            interview={interview}
            onSubmitted={(answer) => {
              if (!alive.current) return;
              apply(answer);
              setNotice({
                title: 'Assessment submitted',
                text: `Your assessment of ${id} is recorded and the interview is marked as completed. The Executive makes the final decision.`,
              });
              focusOn({ id: 'interview-message' });
            }}
            onRefused={(error) => {
              noteRefusal(error);
              setFormKept(true);
            }}
            onReload={reload}
            locked={!canAssess}
            waiting={mutating === 'outcome'}
            begin={() => begin('assessment')}
            end={end}
          />
        ) : null}
        {assessmentNote ? <p className="muted">{assessmentNote}</p> : null}
      </section>

      <section className="card" aria-labelledby="outcome-title">
        <h2 id="outcome-title">Outcome</h2>
        <p>
          <Badge tone={outcome.tone}>{outcome.label}</Badge> {outcome.text}
        </p>
        {interview.outcomeNote ? (
          <p className="prose">
            <strong>Note:</strong> {interview.outcomeNote}
          </p>
        ) : null}
        <p className="muted">
          The outcome says whether the interview took place. It is not a decision: the Executive
          records the final decision, and the applicant sees only the final result once it is
          published.
        </p>
        {showOutcome ? (
          <OutcomeControls
            item={interview}
            send={(value, note) => recordOutcome(id, { outcome: value, note })}
            onDone={apply}
            onRefused={noteRefusal}
            locked={!canRecord}
            disabled={mutating === 'assessment'}
            begin={() => begin('outcome')}
            end={end}
          />
        ) : null}
        {outcomeNote ? <p className="muted">{outcomeNote}</p> : null}
      </section>
      {back}
    </div>
  );
}
