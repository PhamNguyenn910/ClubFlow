import { useState } from 'react';
import { getCampaign, getCampaignDraft } from '../api/campaign.js';
import { ErrorState, Loading } from '../components/DataStates.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { configurationOf } from '../utils/campaignForm.js';
import { CampaignEditor } from './campaign/CampaignEditor.jsx';

/**
 * What the screen works with: the Executive's working copy and, when a campaign is published,
 * its configuration (null otherwise). 404 NOT_FOUND from GET /api/campaign is the documented
 * answer while nothing is published: a state, not a failure.
 */
async function loadCampaign(signal) {
  const [copy, publicCampaign] = await Promise.all([
    getCampaignDraft({ signal }),
    getCampaign({ signal }).catch((error) => {
      if (error.status === 404 && error.code === 'NOT_FOUND') return null;
      throw error;
    }),
  ]);
  return { copy, published: publicCampaign ? configurationOf(publicCampaign) : null };
}

/** C3: the Executive sets up the campaign, saves it as a draft, previews it and publishes it. */
export function ManageCampaignPage() {
  const source = useApiData(loadCampaign, []);
  const [previewing, setPreviewing] = useState(false);
  useDocumentTitle(
    previewing && source.status === 'ready' ? 'Campaign preview' : 'Manage campaign',
  );

  if (source.status !== 'ready') {
    return (
      <>
        <PageHeader eyebrow="Step C3" title="Manage campaign" />
        {source.status === 'loading' ? (
          <Loading label="Loading the campaign…" />
        ) : (
          <ErrorState
            title="The campaign could not be loaded"
            error={source.error}
            onRetry={source.reload}
          />
        )}
      </>
    );
  }
  return (
    <CampaignEditor
      copy={source.data.copy}
      published={source.data.published}
      previewing={previewing}
      onPreview={setPreviewing}
      onServerData={source.setData}
      onReload={() => {
        setPreviewing(false);
        source.reload();
      }}
    />
  );
}
