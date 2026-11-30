// docs/api/07-interviews.md, 08-results.md and 09-notifications.md: interviews of the confirmed
// schedule, assessments and outcomes, final decisions, publication and in-app notifications.
import { instantOf } from './clock.mjs';
import { Fields, REQUIRED, conflict, forbidden, issue, notFound, plural, resultsPublished } from './http.mjs';
import { applicationOf, byId, confirmed, positionOf, roomOf, userOf } from './store.mjs';

const interviewDate = (S) => S.campaign.published.interviewDate;
/** The instant an interview ends, Vietnam time. */
const endsAt = (S, a) => instantOf(interviewDate(S), a.interview.endTime);
/** The interview has ended on the server's clock. The only place this is decided. */
const finished = (S, clock, a) => clock.reached(endsAt(S, a));
/** The applications that have an interview: the rows of the confirmed schedule, by application id. */
const interviewed = (S) => (confirmed(S) ? S.applications.filter((a) => a.interview).sort(byId) : []);
const assessmentOf = (a) => ({ ...(a.interview.assessment || { submittedAt: null, comments: null, positionFitScore: null, communicationScore: null, motivationScore: null, recommendation: null }) });

// ---------------------------------------------------------------- views

/** For the assigned interviewer and the Executive. No e-mail, no phone, no internal screening note. */
function interviewView(S, clock, a) {
  const i = a.interview;
  return {
    applicationId: a.id,
    applicantName: a.fullName,
    studentId: a.studentId,
    faculty: a.faculty,
    positionId: a.positionId,
    positionTitle: positionOf(S, a.positionId).title,
    date: interviewDate(S),
    startTime: i.startTime,
    endTime: i.endTime,
    roomName: roomOf(S, i.roomId).name,
    interviewerId: i.interviewerId,
    interviewerName: userOf(S, i.interviewerId).fullName,
    motivation: a.motivation,
    cvFileName: a.cvFileName,
    cvSizeBytes: a.cvSizeBytes,
    finished: finished(S, clock, a),
    outcome: i.outcome,
    outcomeNote: i.outcomeNote,
    assessment: assessmentOf(a),
  };
}

function resultItem(S, clock, a) {
  const i = a.interview;
  return {
    applicationId: a.id,
    applicantName: a.fullName,
    studentId: a.studentId,
    positionId: a.positionId,
    positionTitle: positionOf(S, a.positionId).title,
    startTime: i.startTime,
    endTime: i.endTime,
    roomName: roomOf(S, i.roomId).name,
    interviewerName: userOf(S, i.interviewerId).fullName,
    finished: finished(S, clock, a),
    outcome: i.outcome,
    outcomeNote: i.outcomeNote,
    assessment: assessmentOf(a),
    decision: a.decision,
    decidedAt: a.decidedAt,
  };
}

/** What stops publication now, and what the Executive is only warned about (PO-08, PO-11). */
function resultIssues(S) {
  const list = interviewed(S);
  const blockers = [];
  const warnings = [];
  if (!confirmed(S)) blockers.push(issue('SCHEDULE_NOT_CONFIRMED', 'Final decisions open after the interview schedule is confirmed.'));
  if (!S.results.publishedAt) {
    const undecided = list.filter((a) => !a.decision).map((a) => a.id);
    if (undecided.length) {
      blockers.push(issue('MISSING_DECISIONS', `${undecided.length} shortlisted ${plural(undecided.length, 'application has', 'applications have')} no final decision.`, undecided));
    }
    const pending = list.filter((a) => a.interview.outcome === 'pending').map((a) => a.id);
    if (pending.length) {
      blockers.push(issue('UNPROCESSED_INTERVIEWS',
        `${pending.length} ${plural(pending.length, 'interview has', 'interviews have')} no recorded outcome. Record an assessment, mark the interview completed or mark the applicant absent.`, pending));
    }
  }
  // A missing assessment alone never stops publication.
  const unassessed = list.filter((a) => a.interview.outcome === 'completed' && !a.interview.assessment).map((a) => a.id);
  if (unassessed.length) {
    warnings.push(issue('MISSING_ASSESSMENTS',
      `${unassessed.length} completed ${plural(unassessed.length, 'interview has', 'interviews have')} no assessment. Publication is still allowed.`, unassessed));
  }
  return { blockers, warnings };
}

function resultsView(S, clock) {
  return {
    scheduleConfirmedAt: S.schedule.confirmedAt,
    publishedAt: S.results.publishedAt,
    items: interviewed(S).map((a) => resultItem(S, clock, a)),
    ...resultIssues(S),
  };
}

// ---------------------------------------------------------------- interviews

export function listInterviews({ S, clock, user }) {
  const items = interviewed(S)
    .filter((a) => a.interview.interviewerId === user.id)
    .sort((a, b) => (a.interview.startTime < b.interview.startTime ? -1 : a.interview.startTime > b.interview.startTime ? 1 : byId(a, b)))
    .map((a) => interviewView(S, clock, a));
  return { status: 200, json: { scheduleConfirmedAt: S.schedule.confirmedAt, items } };
}

/** The application of a confirmed interview; 404 when there is none, 403 for another interviewer's. */
function interviewFor(S, user, applicationId) {
  const a = applicationOf(S, applicationId);
  if (!confirmed(S) || !a || !a.interview) throw notFound(`There is no confirmed interview for application ${applicationId}.`);
  if (user.role === 'interviewer' && a.interview.interviewerId !== user.id) throw forbidden('This interview is assigned to another interviewer.');
  return a;
}

/** "When something can be recorded": not after publication, and only once the interview has ended. */
function recordable(S, clock, a) {
  if (S.results.publishedAt) throw resultsPublished();
  if (!finished(S, clock, a)) {
    throw conflict('INTERVIEW_NOT_FINISHED', `The interview of ${a.id} ends at ${endsAt(S, a)}. Its assessment or outcome can be recorded after that.`);
  }
}

export function getInterview({ S, clock, user, params }) {
  return { status: 200, json: interviewView(S, clock, interviewFor(S, user, params.applicationId)) };
}

/** The one assessment of an interview (PO-07). Sets the outcome to `completed`. */
export function submitAssessment({ S, clock, user, params, json }) {
  const a = interviewFor(S, user, params.applicationId);
  recordable(S, clock, a);
  if (a.interview.assessment) throw conflict('ASSESSMENT_EXISTS', 'An assessment has already been submitted for this interview.');
  if (a.interview.outcome === 'no_show') throw conflict('APPLICANT_ABSENT', 'The applicant is recorded as absent, so this interview takes no assessment.');

  const body = json();
  const f = new Fields();
  const comments = typeof body.comments === 'string' ? body.comments.trim() : '';
  if (!comments) f.add('comments', 'Write the assessment.');
  else if (comments.length > 2000) f.add('comments', 'The assessment must be at most 2000 characters.');
  const scores = {};
  for (const key of ['positionFitScore', 'communicationScore', 'motivationScore']) {
    const v = body[key] ?? null; // left out is the same as null: the interviewer gave none
    if (v !== null && !(Number.isInteger(v) && v >= 1 && v <= 5)) f.add(key, 'A score must be a whole number from 1 to 5, or left empty.');
    scores[key] = v;
  }
  const recommendation = body.recommendation ?? null;
  if (recommendation !== null && !['pass', 'fail'].includes(recommendation)) f.add('recommendation', 'Use pass or fail, or leave the recommendation empty.');
  f.check();

  a.interview.assessment = { submittedAt: clock.now(), comments, ...scores, recommendation };
  a.interview.outcome = 'completed';
  return { status: 201, json: interviewView(S, clock, a) };
}

/** What happened to an interview without an assessment: completed, or the applicant did not attend. */
export function putOutcome({ S, clock, user, params, json }) {
  const a = interviewFor(S, user, params.applicationId);
  recordable(S, clock, a);
  const body = json();
  if (body.outcome === 'no_show' && a.interview.assessment) {
    throw conflict('ASSESSMENT_EXISTS', 'An assessment has already been submitted for this interview, so it cannot be recorded as a no-show.');
  }
  const f = new Fields();
  if (body.outcome === undefined) f.add('outcome', REQUIRED);
  else if (!['completed', 'no_show'].includes(body.outcome)) f.add('outcome', 'Use completed or no_show.');
  const note = body.note ?? null;
  if (note !== null && (typeof note !== 'string' || note.trim().length > 300)) f.add('note', 'The note must be text of at most 300 characters.');
  f.check();

  a.interview.outcome = body.outcome;
  a.interview.outcomeNote = note === null ? null : note.trim() || null;
  return { status: 200, json: interviewView(S, clock, a) };
}

// ---------------------------------------------------------------- results

export function getResults({ S, clock }) {
  return { status: 200, json: resultsView(S, clock) };
}

/** Records or changes one final decision. Nothing is shown to the applicant before publication. */
export function putResult({ S, clock, params, json }) {
  const a = applicationOf(S, params.applicationId);
  if (!a) throw notFound(`There is no application ${params.applicationId}.`);
  if (!confirmed(S)) throw conflict('SCHEDULE_NOT_CONFIRMED', 'Final decisions open after the interview schedule is confirmed.');
  if (S.results.publishedAt) throw resultsPublished();
  if (!a.interview) {
    const why = a.screening.status === 'rejected' ? 'was rejected at CV screening' : 'was not shortlisted';
    throw conflict('NOT_SHORTLISTED', `${a.id} ${why} and takes no final decision.`);
  }
  const body = json();
  const f = new Fields();
  if (body.decision === undefined) f.add('decision', REQUIRED);
  else if (!['pass', 'fail'].includes(body.decision)) f.add('decision', 'Use pass or fail.');
  f.check();

  a.decision = body.decision;
  a.decidedAt = clock.now();
  return { status: 200, json: resultItem(S, clock, a) };
}

/** Publishes the results of the whole campaign, once, and notifies every decided application. */
export function publishResults({ S, clock }) {
  if (S.results.publishedAt) throw resultsPublished();
  const { blockers } = resultIssues(S);
  if (blockers.length) throw conflict('PUBLICATION_BLOCKED', 'The final results cannot be published yet.', [], blockers);

  S.results.publishedAt = clock.now();
  // "HCMUS Creative Society (HCS)" is greeted as "HCS"; a club without a short name by its name.
  const club = S.campaign.published.club;
  const clubName = /\(([^()]+)\)\s*$/.exec(club)?.[1] || club;
  for (const a of interviewed(S)) {
    const title = positionOf(S, a.positionId).title;
    S.notifications.push({
      id: `N${String(S.nextNotificationNumber++).padStart(2, '0')}`,
      userId: a.userId,
      type: 'final_result',
      applicationId: a.id,
      title: `Final result for ${title}`,
      message: a.decision === 'pass'
        ? `Your application ${a.id} for ${title} was successful. Welcome to ${clubName}!`
        : `Your application ${a.id} for ${title} was not successful this time. Thank you for the time you gave to it.`,
      createdAt: clock.now(),
    });
  }
  return { status: 200, json: resultsView(S, clock) };
}

// ---------------------------------------------------------------- notifications

/** The caller's own notifications, newest first, then by id. */
export function listNotifications({ S, user }) {
  const items = S.notifications
    .filter((n) => n.userId === user.id)
    .sort((a, b) => (a.createdAt > b.createdAt ? -1 : a.createdAt < b.createdAt ? 1 : byId(a, b)))
    .map(({ userId: _owner, ...n }) => n);
  return { status: 200, json: { items } };
}
