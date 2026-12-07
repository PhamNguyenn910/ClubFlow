import { Link } from 'react-router-dom';
import { getApplications } from '../api/applications.js';
import { getCampaign } from '../api/campaign.js';
import { getInterviewSetup } from '../api/interviewSetup.js';
import { getSchedule } from '../api/schedule.js';
import { EmptyState, ErrorState, Loading } from '../components/DataStates.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { ScheduleWorkspace } from './schedule/ScheduleWorkspace.jsx';

/**
 * Everything the screen shows, read in one go: the schedule; the interview setup, for the
 * interviewers and rooms the slot editor offers; the published campaign (null while none is
 * published), for the times of the windows applicants chose; and the statistics of the
 * application list, to tell "no application yet" from "none shortlisted".
 */
async function loadSchedulePage(signal) {
  const [schedule, setup, campaign, list] = await Promise.all([
    getSchedule({ signal }),
    getInterviewSetup({ signal }),
    getCampaign({ signal }).catch((error) => {
      if (error.status === 404 && error.code === 'NOT_FOUND') return null;
      throw error;
    }),
    getApplications({}, { signal }),
  ]);
  return { schedule, setup, campaign, stats: list.stats };
}

/** C8 and C9: generate, adjust, save and confirm the interview schedule. */
export function SchedulePage() {
  useDocumentTitle('Interview Scheduling');
  const source = useApiData(loadSchedulePage, []);

  const header = (
    <PageHeader eyebrow="Steps C8–C9" title="Interview Scheduling">
      <p className="lead">
        Generate a draft for the shortlisted applications, adjust it by hand, save it, and confirm
        it once nothing blocks confirmation. Every time, interviewer and room is checked by the
        server.
      </p>
    </PageHeader>
  );
  if (source.status === 'loading')
    return (
      <>
        {header}
        <Loading label="Loading the interview schedule…" />
      </>
    );
  if (source.status === 'error') {
    return (
      <>
        {header}
        <ErrorState
          title="The interview schedule could not be loaded"
          error={source.error}
          onRetry={source.reload}
        />
      </>
    );
  }
  if (!source.data.campaign) {
    return (
      <>
        {header}
        <EmptyState title="Publish the campaign first">
          <p>
            The schedule is made for the interview date and the availability windows of the
            published campaign, for applications that were shortlisted. No campaign has been
            published yet, so there is nothing to schedule.
          </p>
          <Link className="btn btn-primary" to="/executive/campaign">
            Go to Manage campaign
          </Link>
          <button type="button" className="btn btn-secondary" onClick={source.reload}>
            Check again
          </button>
        </EmptyState>
      </>
    );
  }
  return <ScheduleWorkspace header={header} initial={source.data} onReload={source.reload} />;
}
