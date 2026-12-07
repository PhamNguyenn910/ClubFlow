import { Link } from 'react-router-dom';
import { getCampaign } from '../api/campaign.js';
import { getInterviewSetup } from '../api/interviewSetup.js';
import { EmptyState, ErrorState, Loading } from '../components/DataStates.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { SetupEditor } from './setup/SetupEditor.jsx';

/**
 * The setup object and the published campaign, whose positions the interviewers are assigned
 * to. `campaign` is null while nothing is published (404 NOT_FOUND from GET /api/campaign).
 */
async function loadSetup(signal) {
  const [setup, campaign] = await Promise.all([
    getInterviewSetup({ signal }),
    getCampaign({ signal }).catch((error) => {
      if (error.status === 404 && error.code === 'NOT_FOUND') return null;
      throw error;
    }),
  ]);
  return { setup, campaign };
}

/** C4: interviewers per position, their availability, the rooms and the slot duration. */
export function InterviewSetupPage() {
  const source = useApiData(loadSetup, []);
  useDocumentTitle('Interview setup');

  const header = (
    <PageHeader eyebrow="Step C4" title="Interview setup">
      <p className="lead">
        Who interviews for which position, when they are available, which rooms are used and how
        long one interview takes.
      </p>
    </PageHeader>
  );
  if (source.status === 'loading')
    return (
      <>
        {header}
        <Loading label="Loading the interview setup…" />
      </>
    );
  if (source.status === 'error') {
    return (
      <>
        {header}
        <ErrorState
          title="The interview setup could not be loaded"
          error={source.error}
          onRetry={source.reload}
        />
      </>
    );
  }

  const { setup, campaign } = source.data;
  if (!campaign) {
    return (
      <>
        {header}
        <EmptyState title="Publish the campaign first">
          <p>
            Interviewers are assigned to the positions of the published campaign, and the interview
            date comes from it. No campaign has been published yet, so there is nothing to set up
            here.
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
  return (
    <SetupEditor
      header={header}
      setup={setup}
      campaign={campaign}
      onSaved={(answer) => source.setData({ setup: answer, campaign })}
      onReload={source.reload}
    />
  );
}
