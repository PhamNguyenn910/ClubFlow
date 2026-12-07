import { useState } from 'react';
import { Alert } from '../../components/Alert.jsx';
import { Badge } from '../../components/Badge.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { EmptyState, ErrorState, Loading } from '../../components/DataStates.jsx';
import { Field } from '../../components/Field.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { fieldPath } from '../../utils/fieldErrors.js';

/**
 * DEVELOPMENT ONLY: /dev/components exists under `npm run dev` and is left out of the build.
 * It shows the shared components next to each other, with made-up text, so that a change to the
 * styles can be checked in one place. It is not a screen of the product.
 */
export default function ComponentsPreview() {
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState('nothing yet');
  const [retries, setRetries] = useState(0);
  useDocumentTitle('Components');
  return (
    <>
      <PageHeader eyebrow="Development only" title="Components">
        <p className="lead">
          The shared building blocks of the screens. This address is not part of the build.
        </p>
      </PageHeader>
      <section className="card" aria-labelledby="preview-actions">
        <h2 id="preview-actions">Buttons and badges</h2>
        <div className="button-row">
          <button type="button" className="btn btn-primary">
            Primary
          </button>
          <button type="button" className="btn btn-secondary">
            Secondary
          </button>
          <button type="button" className="btn">
            Plain
          </button>
          <button type="button" className="btn btn-danger">
            Danger
          </button>
          <button type="button" className="btn btn-primary" disabled>
            Disabled
          </button>
        </div>
        <div className="badge-row">
          <Badge>Neutral</Badge>
          <Badge tone="primary">Primary</Badge>
          <Badge tone="success">Success</Badge>
          <Badge tone="warning">Warning</Badge>
          <Badge tone="danger">Danger</Badge>
        </div>
      </section>
      <section className="card" aria-labelledby="preview-alerts">
        <h2 id="preview-alerts">Alerts</h2>
        <Alert tone="info" title="Information">
          A neutral remark.
        </Alert>
        <Alert tone="success">A change was saved.</Alert>
        <Alert tone="warning">Something needs attention.</Alert>
        <Alert tone="danger" title="A request failed">
          The message of the API is shown here.
        </Alert>
      </section>
      <form
        className="card form"
        aria-labelledby="preview-fields"
        onSubmit={(event) => event.preventDefault()}
      >
        <h2 id="preview-fields">Fields</h2>
        <Field
          label="A field with a hint"
          name="plain"
          hint="The hint explains what is expected."
          defaultValue=""
        />
        <Field
          label="A field in a repeated row, with an error"
          name={fieldPath('positions', 4, 'quota')}
          defaultValue="0"
          error="The quota must be a whole number from 1 to 50."
        />
        <Field as="textarea" label="A text area" name="description" defaultValue="" />
        <Field as="select" label="A select" name="slotMinutes" defaultValue="20">
          <option value="15">15 minutes</option>
          <option value="20">20 minutes</option>
          <option value="30">30 minutes</option>
        </Field>
      </form>
      <section className="card" aria-labelledby="preview-states">
        <h2 id="preview-states">Data states</h2>
        <Loading label="Loading the list…" />
        <ErrorState
          error={{
            message: 'The server could not be reached. Check the connection and try again.',
          }}
          onRetry={() => setRetries((n) => n + 1)}
        />
        <p>Retry was pressed {retries} time(s).</p>
        <EmptyState title="Nothing here yet">
          <p>An empty list says what can be done next.</p>
        </EmptyState>
      </section>
      <section className="card" aria-labelledby="preview-dialog">
        <h2 id="preview-dialog">Confirmation dialog</h2>
        <button type="button" className="btn btn-secondary" onClick={() => setAsking(true)}>
          Open the dialog
        </button>
        <p>Last answer: {answer}.</p>
        <ConfirmDialog
          open={asking}
          title="Go ahead?"
          confirmLabel="Yes, go ahead"
          onConfirm={() => {
            setAnswer('confirmed');
            setAsking(false);
          }}
          onCancel={() => {
            setAnswer('cancelled');
            setAsking(false);
          }}
        >
          <p>The dialog says what will happen and what cannot be undone.</p>
        </ConfirmDialog>
      </section>
    </>
  );
}
