import { Alert } from '../../components/Alert.jsx';
import { CampaignDetails, Missing } from '../../components/CampaignDetails.jsx';
import { EmptyState } from '../../components/DataStates.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { quotaOf } from '../../utils/campaignForm.js';
import { formatDate } from '../../utils/dates.js';

const day = (value) =>
  value ? <time dateTime={value}>{formatDate(value)}</time> : <Missing>Not set yet</Missing>;

/**
 * Preview Campaign: the values that are in the form now, laid out like the public campaign page.
 * It reads the form and nothing else: no request is sent, nothing is saved or published, and no
 * state or timestamp is shown that only the server can give (whether applications are open, the
 * exact opening and closing times).
 */
export function CampaignPreview({ form, onBack }) {
  const positions = form.positions.map((row) => {
    const quota = quotaOf(row.quota);
    return {
      key: row.key,
      department: row.department.trim(),
      title: row.title.trim(),
      quota: typeof quota === 'number' ? quota : null,
      description: row.description.trim(),
      requirements: row.requirements.trim(),
    };
  });
  return (
    <>
      <div data-message tabIndex={-1} className="message-region">
        <Alert tone="warning" title="Preview of unpublished form content">
          <p>
            This is how the campaign page would show the values that are in the form right now.
            Opening the preview has not saved or published anything, and visitors do not see this.
          </p>
          <div className="button-row">
            <button type="button" className="btn btn-secondary" onClick={onBack}>
              Back to editing
            </button>
          </div>
        </Alert>
      </div>

      <div className="preview-frame">
        <PageHeader
          eyebrow={form.club.trim() || 'Club name not filled in'}
          title={form.name.trim() || 'Campaign name not filled in'}
        >
          <p className="lead prose">
            {form.description.trim() || <Missing>Description not filled in</Missing>}
          </p>
        </PageHeader>

        <CampaignDetails
          dates={[
            { label: 'Applications open on', value: day(form.opensOn) },
            { label: 'Last day to apply', value: day(form.closesOn) },
            { label: 'Interviews', value: day(form.interviewDate) },
          ]}
          datesNote="The preview shows the dates of the form. The opening and closing times of the public page are set by the server when the campaign is published."
          instructions={form.instructions.trim()}
          positions={positions}
          noPositions={
            <EmptyState title="No positions have been added yet">
              <p>Positions added in the form appear here.</p>
            </EmptyState>
          }
        />

        <section className="card" aria-labelledby="preview-windows-title">
          <h2 id="preview-windows-title">Interview availability windows</h2>
          <p className="muted">Applicants choose from these windows in the application form.</p>
          {form.availabilityWindows.length === 0 ? (
            <EmptyState title="No availability windows have been added yet" />
          ) : (
            <ul className="badge-row">
              {form.availabilityWindows.map((row) => (
                <li key={row.key}>
                  <span className="badge">
                    {row.startTime || 'start not set'} – {row.endTime || 'end not set'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="button-row">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          Back to editing
        </button>
      </div>
    </>
  );
}
