// docs/api/07-interviews.md, 08-results.md and 09-notifications.md: interviews of the confirmed
// schedule, assessments and outcomes, final decisions, publication and in-app notifications.
import { instantOf } from './clock.mjs';
import {
  isStorageText,
  INVALID_TEXT,
  Fields,
  REQUIRED,
  conflict,
  forbidden,
  notFound,
  resultsPublished,
} from './http.mjs';
import { applicationOf, byId, confirmed, positionOf, roomOf, userOf } from './store.mjs';

export const interviewDate = (S) => S.campaign.published.interviewDate;
/** The instant an interview ends, Vietnam time. */
export const endsAt = (S, a) => instantOf(interviewDate(S), a.interview.endTime);
/** The interview has ended on the server's clock. The only place this is decided. */
export const finished = (S, clock, a) => clock.reached(endsAt(S, a));
/** The applications that have an interview: the rows of the confirmed schedule, by application id. */
export const interviewed = (S) =>
  confirmed(S) ? S.applications.filter((a) => a.interview).sort(byId) : [];
export const assessmentOf = (a) => ({
  ...(a.interview.assessment || {
    submittedAt: null,
    comments: null,
    positionFitScore: null,
    communicationScore: null,
    motivationScore: null,
    recommendation: null,
  }),
});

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
// ---------------------------------------------------------------- interviews

export function listInterviews({ S, clock, user }) {
  const items = interviewed(S)
    .filter((a) => a.interview.interviewerId === user.id)
    .sort((a, b) =>
      a.interview.startTime < b.interview.startTime
        ? -1
        : a.interview.startTime > b.interview.startTime
          ? 1
          : byId(a, b),
    )
    .map((a) => interviewView(S, clock, a));
  return { status: 200, json: { scheduleConfirmedAt: S.schedule.confirmedAt, items } };
}

/** The application of a confirmed interview; 404 when there is none, 403 for another interviewer's. */
function interviewFor(S, user, applicationId) {
  const a = applicationOf(S, applicationId);
  if (!confirmed(S) || !a || !a.interview)
    throw notFound(`There is no confirmed interview for application ${applicationId}.`);
  if (user.role === 'interviewer' && a.interview.interviewerId !== user.id)
    throw forbidden('This interview is assigned to another interviewer.');
  return a;
}

/** "When something can be recorded": not after publication, and only once the interview has ended. */
function recordable(S, clock, a) {
  if (S.results.publishedAt) throw resultsPublished();
  if (!finished(S, clock, a)) {
    throw conflict(
      'INTERVIEW_NOT_FINISHED',
      `The interview of ${a.id} ends at ${endsAt(S, a)}. Its assessment or outcome can be recorded after that.`,
    );
  }
}

export function getInterview({ S, clock, user, params }) {
  return {
    status: 200,
    json: interviewView(S, clock, interviewFor(S, user, params.applicationId)),
  };
}

/** The one assessment of an interview (PO-07). Sets the outcome to `completed`. */
export function submitAssessment({ S, clock, user, params, json }) {
  const a = interviewFor(S, user, params.applicationId);
  recordable(S, clock, a);
  if (a.interview.assessment)
    throw conflict(
      'ASSESSMENT_EXISTS',
      'An assessment has already been submitted for this interview.',
    );
  if (a.interview.outcome === 'no_show')
    throw conflict(
      'APPLICANT_ABSENT',
      'The applicant is recorded as absent, so this interview takes no assessment.',
    );

  const body = json();
  const f = new Fields();
  const comments = typeof body.comments === 'string' ? body.comments.trim() : '';
  if (!comments) f.add('comments', 'Write the assessment.');
  else if (!isStorageText(comments)) f.add('comments', INVALID_TEXT);
  else if (comments.length > 2000)
    f.add('comments', 'The assessment must be at most 2000 characters.');
  const scores = {};
  for (const key of ['positionFitScore', 'communicationScore', 'motivationScore']) {
    const v = body[key] ?? null; // left out is the same as null: the interviewer gave none
    if (v !== null && !(Number.isInteger(v) && v >= 1 && v <= 5))
      f.add(key, 'A score must be a whole number from 1 to 5, or left empty.');
    scores[key] = v;
  }
  const recommendation = body.recommendation ?? null;
  if (recommendation !== null && !['pass', 'fail'].includes(recommendation))
    f.add('recommendation', 'Use pass or fail, or leave the recommendation empty.');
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
    throw conflict(
      'ASSESSMENT_EXISTS',
      'An assessment has already been submitted for this interview, so it cannot be recorded as a no-show.',
    );
  }
  const f = new Fields();
  if (body.outcome === undefined) f.add('outcome', REQUIRED);
  else if (!['completed', 'no_show'].includes(body.outcome))
    f.add('outcome', 'Use completed or no_show.');
  const note = body.note ?? null;
  if (note !== null && (!isStorageText(note) || note.trim().length > 300))
    f.add('note', 'The note must be text of at most 300 characters.');
  f.check();

  a.interview.outcome = body.outcome;
  a.interview.outcomeNote = note === null ? null : note.trim() || null;
  return { status: 200, json: interviewView(S, clock, a) };
}
