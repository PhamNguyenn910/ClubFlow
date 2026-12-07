// How interviews, assessments, outcomes and final decisions are named on screen
// (docs/api/07-interviews.md, 08-results.md). The server decides every value and every rule;
// this module only names them, counts the rows the server sent and checks a form before it is sent.

export const COMMENTS_MAX = 2000;
export const NOTE_MAX = 300;
export const SCORE_FIELDS = [
  ['positionFitScore', 'Position fit'],
  ['communicationScore', 'Communication'],
  ['motivationScore', 'Motivation'],
];

/** The outcome of an interview: a fact about the interview, not a decision. */
export const OUTCOMES = {
  pending: {
    label: 'Outcome pending',
    tone: 'warning',
    text: 'Nothing has been recorded about this interview yet.',
  },
  completed: { label: 'Completed', tone: 'primary', text: 'The interview took place.' },
  no_show: { label: 'No-show', tone: 'danger', text: 'The applicant did not attend.' },
};
export const outcomeOf = (outcome) =>
  OUTCOMES[outcome] || { label: outcome || 'Unknown', tone: 'neutral', text: '' };

/** The four cases the contract tells apart (PO-08, PO-11). */
export function assessmentCaseOf(item) {
  if (item.assessment && item.assessment.submittedAt) return 'assessed';
  if (item.outcome === 'completed') return 'missing';
  if (item.outcome === 'no_show') return 'absent';
  return 'pending';
}
export const ASSESSMENT_CASES = {
  assessed: {
    label: 'Assessment submitted',
    tone: 'success',
    text: 'The interviewer submitted a written assessment.',
  },
  missing: {
    label: 'Completed without assessment',
    tone: 'warning',
    text: 'The interview took place, but no assessment was submitted. It does not block publication.',
  },
  absent: {
    label: 'No assessment: no-show',
    tone: 'neutral',
    text: 'The applicant did not attend, so the interview takes no assessment.',
  },
  pending: {
    label: 'Interview not dealt with yet',
    tone: 'warning',
    text: 'No assessment and no recorded outcome yet.',
  },
};

/** The Executive's final decision. Never the same thing as a recommendation. */
export const DECISIONS = {
  pass: { label: 'Pass', tone: 'success' },
  fail: { label: 'Fail', tone: 'danger' },
};
export const decisionOf = (decision) =>
  DECISIONS[decision] || { label: 'No decision yet', tone: 'neutral' };

/** The interviewer's optional advice. Absent means no recommendation was given, never Fail. */
export const RECOMMENDATIONS = { pass: 'Recommends pass', fail: 'Recommends fail' };
export const recommendationOf = (value) => RECOMMENDATIONS[value] || 'No recommendation given';

/** The counts of the Results screen, from the items the server sent. Decisions and outcomes are counted apart. */
export function countResults(items) {
  const c = {
    total: items.length,
    decided: 0,
    undecided: 0,
    pass: 0,
    fail: 0,
    pending: 0,
    assessed: 0,
    missing: 0,
    absent: 0,
  };
  for (const item of items) {
    if (item.decision === 'pass' || item.decision === 'fail') {
      c.decided += 1;
      c[item.decision] += 1;
    } else c.undecided += 1;
    c[assessmentCaseOf(item)] += 1;
  }
  return c;
}

/** The checks of the assessment form before it is sent. Keys are the API's field names. */
export function validateAssessment(values) {
  const errors = {};
  const comments = values.comments.trim();
  if (!comments) errors.comments = 'Write the assessment.';
  else if (comments.length > COMMENTS_MAX)
    errors.comments = `The assessment must be at most ${COMMENTS_MAX} characters (now ${comments.length}).`;
  for (const [key] of SCORE_FIELDS) {
    const v = values[key];
    if (v !== '' && !/^[1-5]$/.test(v))
      errors[key] = 'A score must be a whole number from 1 to 5, or left empty.';
  }
  if (!['', 'pass', 'fail'].includes(values.recommendation))
    errors.recommendation = 'Use pass or fail, or leave the recommendation empty.';
  return errors;
}

/** The form's values -> the body of POST /api/interviews/:applicationId/assessment. An empty optional value is null, never 0. */
export function assessmentBody(values) {
  const score = (v) => (v === '' ? null : Number(v));
  return {
    comments: values.comments,
    positionFitScore: score(values.positionFitScore),
    communicationScore: score(values.communicationScore),
    motivationScore: score(values.motivationScore),
    recommendation: values.recommendation === '' ? null : values.recommendation,
  };
}
