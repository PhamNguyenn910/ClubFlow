import { interviewed, assessmentOf, finished } from './interviews.mjs';
// docs/api/07-interviews.md, 08-results.md and 09-notifications.md: interviews of the confirmed
// schedule, assessments and outcomes, final decisions, publication and in-app notifications.
import { applicationOf, byId, confirmed, positionOf, roomOf, userOf } from './store.mjs';
import { Fields, REQUIRED, conflict, issue, notFound, plural, resultsPublished } from './http.mjs';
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
  if (!confirmed(S))
    blockers.push(
      issue(
        'SCHEDULE_NOT_CONFIRMED',
        'Final decisions open after the interview schedule is confirmed.',
      ),
    );
  if (!S.results.publishedAt) {
    const undecided = list.filter((a) => !a.decision).map((a) => a.id);
    if (undecided.length) {
      blockers.push(
        issue(
          'MISSING_DECISIONS',
          `${undecided.length} shortlisted ${plural(undecided.length, 'application has', 'applications have')} no final decision.`,
          undecided,
        ),
      );
    }
    const pending = list.filter((a) => a.interview.outcome === 'pending').map((a) => a.id);
    if (pending.length) {
      blockers.push(
        issue(
          'UNPROCESSED_INTERVIEWS',
          `${pending.length} ${plural(pending.length, 'interview has', 'interviews have')} no recorded outcome. Record an assessment, mark the interview completed or mark the applicant absent.`,
          pending,
        ),
      );
    }
  }
  // A missing assessment alone never stops publication.
  const unassessed = list
    .filter((a) => a.interview.outcome === 'completed' && !a.interview.assessment)
    .map((a) => a.id);
  if (unassessed.length) {
    warnings.push(
      issue(
        'MISSING_ASSESSMENTS',
        `${unassessed.length} completed ${plural(unassessed.length, 'interview has', 'interviews have')} no assessment. Publication is still allowed.`,
        unassessed,
      ),
    );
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
export function getResults({ S, clock }) {
  return { status: 200, json: resultsView(S, clock) };
}

/** Records or changes one final decision. Nothing is shown to the applicant before publication. */
export function putResult({ S, clock, params, json }) {
  const a = applicationOf(S, params.applicationId);
  if (!a) throw notFound(`There is no application ${params.applicationId}.`);
  if (!confirmed(S))
    throw conflict(
      'SCHEDULE_NOT_CONFIRMED',
      'Final decisions open after the interview schedule is confirmed.',
    );
  if (S.results.publishedAt) throw resultsPublished();
  if (!a.interview) {
    const why =
      a.screening.status === 'rejected' ? 'was rejected at CV screening' : 'was not shortlisted';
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
  if (blockers.length)
    throw conflict(
      'PUBLICATION_BLOCKED',
      'The final results cannot be published yet.',
      [],
      blockers,
    );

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
      message:
        a.decision === 'pass'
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
