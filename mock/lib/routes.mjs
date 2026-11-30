// The 31 endpoints of docs/api/README.md, section 8, in the order of its table.
import * as applications from './applications.mjs';
import * as auth from './auth.mjs';
import * as campaign from './campaign.mjs';
import * as interviews from './interviews.mjs';
import * as schedule from './schedule.mjs';
import * as setup from './setup.mjs';

const PUBLIC = null;
const EXECUTIVE = ['executive'];
const APPLICANT = ['applicant'];
const INTERVIEWER = ['interviewer'];
const EVERY_ROLE = ['executive', 'applicant', 'interviewer'];

// method, path, roles that may call it, handler. "owner" and "assigned" are checked by the handler.
const TABLE = [
  ['POST', '/api/auth/login', PUBLIC, auth.login],
  ['GET', '/api/auth/me', EVERY_ROLE, auth.me],
  ['GET', '/api/campaign', PUBLIC, campaign.getCampaign],
  ['GET', '/api/campaign/draft', EXECUTIVE, campaign.getDraft],
  ['PUT', '/api/campaign/draft', EXECUTIVE, campaign.putDraft],
  ['POST', '/api/campaign/publish', EXECUTIVE, campaign.publish],
  ['POST', '/api/campaign/close-applications', EXECUTIVE, campaign.closeApplications],
  ['GET', '/api/interview-setup', EXECUTIVE, setup.getSetup],
  ['PUT', '/api/interview-setup', EXECUTIVE, setup.putSetup],
  ['GET', '/api/my/applications', APPLICANT, applications.listMine],
  ['POST', '/api/my/applications', APPLICANT, applications.submit],
  ['GET', '/api/my/applications/:id', APPLICANT, applications.getMine],
  ['GET', '/api/applications/:id/cv', EVERY_ROLE, applications.getCv],
  ['GET', '/api/applications', EXECUTIVE, applications.list],
  ['GET', '/api/applications/:id', EXECUTIVE, applications.getOne],
  ['PATCH', '/api/applications/:id', EXECUTIVE, applications.patch],
  ['GET', '/api/exports/applications', EXECUTIVE, applications.exportApplications],
  ['GET', '/api/schedule', EXECUTIVE, schedule.getSchedule],
  ['POST', '/api/schedule/generate', EXECUTIVE, schedule.generate],
  ['POST', '/api/schedule/draft/check', EXECUTIVE, schedule.checkDraft],
  ['PUT', '/api/schedule/draft', EXECUTIVE, schedule.saveDraft],
  ['POST', '/api/schedule/confirm', EXECUTIVE, schedule.confirm],
  ['GET', '/api/exports/schedule', EXECUTIVE, schedule.exportSchedule],
  ['GET', '/api/interviews', INTERVIEWER, interviews.listInterviews],
  ['GET', '/api/interviews/:applicationId', INTERVIEWER, interviews.getInterview],
  ['POST', '/api/interviews/:applicationId/assessment', INTERVIEWER, interviews.submitAssessment],
  ['PUT', '/api/interviews/:applicationId/outcome', ['interviewer', 'executive'], interviews.putOutcome],
  ['GET', '/api/results', EXECUTIVE, interviews.getResults],
  ['PUT', '/api/results/:applicationId', EXECUTIVE, interviews.putResult],
  ['POST', '/api/results/publish', EXECUTIVE, interviews.publishResults],
  ['GET', '/api/notifications', EVERY_ROLE, interviews.listNotifications],
];

const ROUTES = TABLE.map(([method, path, roles, handler]) => ({ method, path, roles, handler, segments: path.split('/') }));

/**
 * The route of a request and its path parameters, or null when no endpoint has this method and
 * path.
 */
export function findRoute(method, pathname) {
  const parts = pathname.split('/');
  for (const route of ROUTES) {
    if (route.method !== method || route.segments.length !== parts.length) continue;
    const params = {};
    let matches = true;
    for (let i = 0; i < parts.length && matches; i++) {
      const segment = route.segments[i];
      if (segment.startsWith(':')) {
        try { params[segment.slice(1)] = decodeURIComponent(parts[i]); } catch { matches = false; }
        if (!parts[i]) matches = false;
      } else if (segment !== parts[i]) matches = false;
    }
    if (matches) return { route, params };
  }
  return null;
}
