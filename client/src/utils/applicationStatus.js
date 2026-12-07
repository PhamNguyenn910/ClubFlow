// How the stages of an application are named on screen (docs/api/04-applications.md and
// 05-screening.md). The statuses themselves always come from the API; nothing here works one out.
import { formatDate, formatInstant } from './dates.js';

/** CV screening. `short` is the label of the Executive's list; `label` the applicant's. */
export const SCREENING = {
  submitted: { label: 'Submitted', short: 'Submitted', tone: 'neutral' },
  shortlisted: { label: 'Shortlisted', short: 'Shortlisted', tone: 'primary' },
  rejected: { label: 'Rejected at CV screening', short: 'Rejected', tone: 'danger' },
};

/** The final decision, once the results of the campaign are published. */
export const FINAL = {
  pass: { label: 'Passed', tone: 'success' },
  fail: { label: 'Not selected', tone: 'neutral' },
};

export const screeningOf = (status) =>
  SCREENING[status] || { label: status, short: status, tone: 'neutral' };

/**
 * The label of an application in My applications, first match first (04-applications.md):
 * a published final decision, then a confirmed interview, then the CV screening status.
 */
export function applicantStatus(application) {
  const decision = application.finalResult ? application.finalResult.decision : null;
  if (decision && FINAL[decision]) return FINAL[decision];
  if (application.interview && application.interview.startTime)
    return { label: 'Interview scheduled', tone: 'success' };
  return screeningOf(application.screening ? application.screening.status : '');
}

/** { 'win-1': { startTime, endTime } } from the published campaign; {} when it is not known. */
export function windowsById(campaign) {
  const windows =
    campaign && Array.isArray(campaign.availabilityWindows) ? campaign.availabilityWindows : [];
  return Object.fromEntries(windows.map((w) => [w.id, w]));
}

/**
 * The three stages of one application as its applicant may see them: CV screening, the
 * interview, the final result. Each comes from its own fields of the API: an interview appears
 * only once the schedule is confirmed and a result only once the results are published, so a
 * draft or an unpublished decision is never shown as if it were official.
 */
export function stagesOf(application) {
  const { screening, interview, finalResult } = application;
  const rejected = screening.status === 'rejected';
  const screeningText =
    {
      submitted: 'Received. The club has not reviewed it yet.',
      shortlisted: 'Passed CV screening. This is not an admission: the next step is an interview.',
      rejected: 'Not shortlisted at CV screening.',
    }[screening.status] || '';

  let interviewText;
  if (interview && interview.startTime) {
    interviewText = `${formatDate(interview.date)}, ${interview.startTime}–${interview.endTime}, room ${interview.roomName}, with ${interview.interviewerName}.`;
  } else if (rejected) {
    interviewText = 'No interview: the application was not shortlisted.';
  } else {
    interviewText =
      'No interview time yet. It appears here when the club confirms the interview schedule.';
  }

  let resultText;
  if (finalResult && finalResult.decision && FINAL[finalResult.decision]) {
    resultText = `${FINAL[finalResult.decision].label}. Published ${formatInstant(finalResult.publishedAt)}.`;
  } else if (rejected) {
    resultText = 'No final result: the application was not shortlisted.';
  } else {
    resultText =
      'Not published yet. The club publishes the final results of the whole campaign at once.';
  }
  const confirmed = Boolean(interview && interview.startTime);
  const published = Boolean(finalResult && finalResult.decision && FINAL[finalResult.decision]);
  // `short` is what the list of applications shows; `text` is the sentence of the application's page.
  return [
    {
      key: 'screening',
      name: 'CV screening',
      label: screeningOf(screening.status).label,
      short: screeningOf(screening.status).label,
      text: screeningText,
    },
    {
      key: 'interview',
      name: 'Interview',
      label: confirmed ? 'Confirmed' : 'Not scheduled',
      short: confirmed
        ? `${formatDate(interview.date)}, ${interview.startTime}–${interview.endTime}, room ${interview.roomName}`
        : rejected
          ? 'No interview'
          : 'Not scheduled yet',
      text: interviewText,
    },
    {
      key: 'result',
      name: 'Final result',
      label: published ? 'Published' : 'Not published',
      short: published
        ? FINAL[finalResult.decision].label
        : rejected
          ? 'None: not shortlisted'
          : 'Not published yet',
      text: resultText,
    },
  ];
}
