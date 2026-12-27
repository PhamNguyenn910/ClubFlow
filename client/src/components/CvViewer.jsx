import { useEffect } from 'react';
import { getCv } from '../api/applications.js';
import { useApiData } from '../hooks/useApiData.js';
import { useObjectUrl } from '../hooks/useObjectUrl.js';
import { formatBytes, saveBlob } from '../utils/files.js';
import { ErrorState, Loading } from './DataStates.jsx';

/** False only when the browser says it cannot show a PDF inside a page. */
const pdfInPage = () => typeof navigator === 'undefined' || navigator.pdfViewerEnabled !== false;

/**
 * The CV of one application. The file is fetched with the Authorization header and shown from a
 * temporary address in memory: the API's own address is never put in a link or a frame, because
 * those cannot carry the header. Used by the Executive's review, the applicant's own application
 * and, later, the interviewer's screen.
 *
 * Mount it with key={applicationId}. Another application then starts from its own loading state:
 * the request for the previous one is cancelled, an answer that still arrives is ignored, and the
 * previous temporary address is freed, so one application's CV never shows under another's name.
 *
 * On a screen where other requests can fail at the same time, give `retryRef` and `onRetry`:
 * while the CV has failed the viewer puts its own reload into `retryRef.current`, and its Retry
 * button calls `onRetry`, the screen's one action that retries everything that failed.
 */
export function CvViewer({
  applicationId,
  fileName,
  sizeBytes,
  headingLevel = 3,
  retryRef,
  onRetry,
}) {
  const cv = useApiData((signal) => getCv(applicationId, { signal }), [applicationId]);
  const failed = cv.status === 'error';
  const reloadCv = cv.reload;
  useEffect(() => {
    if (!retryRef || !failed) return undefined;
    retryRef.current = reloadCv;
    return () => {
      retryRef.current = null;
    };
  }, [failed, reloadCv, retryRef]);
  const file = cv.status === 'ready' ? cv.data : null;
  const url = useObjectUrl(file ? file.blob : null);
  const name = (file && file.fileName) || fileName || `${applicationId}-CV.pdf`;
  const Heading = `h${headingLevel}`;
  const titleId = `cv-${applicationId}-title`;

  return (
    <section className="cv-viewer" aria-labelledby={titleId} data-application={applicationId}>
      <div>
        <Heading id={titleId}>CV</Heading>
        <p className="muted cv-meta">
          {fileName || name}
          {Number.isFinite(sizeBytes) ? ` · ${formatBytes(sizeBytes)}` : ''}
        </p>
      </div>
      {cv.status === 'loading' ? <Loading label={`Loading the CV of ${applicationId}…`} /> : null}
      {cv.status === 'error' ? (
        <ErrorState
          title="The CV could not be loaded"
          error={cv.error}
          onRetry={onRetry || cv.reload}
        />
      ) : null}
      {file ? (
        <>
          <div className="button-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => saveBlob(file.blob, name)}
            >
              Download CV
            </button>
            {url ? (
              <a className="btn" href={url} target="_blank" rel="noopener">
                Open the CV in a new tab
              </a>
            ) : null}
          </div>
          {url && pdfInPage() ? (
            <object
              className="cv-frame"
              data={url}
              type="application/pdf"
              title={`CV of application ${applicationId}: ${name}`}
            >
              <p className="cv-fallback">
                This browser cannot show the PDF inside the page. Use Download CV, or open it in a
                new tab.
              </p>
            </object>
          ) : (
            <p className="cv-fallback">
              This browser cannot show the PDF inside the page. Use Download CV, or open it in a new
              tab.
            </p>
          )}
        </>
      ) : null}
    </section>
  );
}
