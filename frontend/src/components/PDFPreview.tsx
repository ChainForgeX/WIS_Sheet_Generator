import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

interface PDFPreviewProps {
  label: string;
  fileUrl: string;
  fileName: string;
}

/** Renders the first page of a PDF with an option to view it fullscreen. */
export default function PDFPreview({ label, fileUrl, fileName }: PDFPreviewProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [loadError, setLoadError] = useState(false);

  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--color-ink)]">{label}</h3>
        <button
          type="button"
          onClick={() => setIsFullscreen(true)}
          className="rounded-md border border-[var(--color-border-strong)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-card)] focus-visible:outline-2"
        >
          Fullscreen
        </button>
      </div>

      <div className="mt-3 flex h-72 items-center justify-center overflow-hidden rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
        {loadError ? (
          <p className="px-4 text-center text-xs text-[var(--color-ink-muted)]">
            Preview unavailable for this file.
          </p>
        ) : (
          <Document
            file={fileUrl}
            onLoadSuccess={({ numPages }) => setPageCount(numPages)}
            onLoadError={() => setLoadError(true)}
            loading={<PreviewSpinner />}
          >
            <Page pageNumber={1} height={280} renderAnnotationLayer={false} renderTextLayer={false} />
          </Document>
        )}
      </div>

      <p className="mt-2 text-xs text-[var(--color-ink-faint)]">
        Page 1{pageCount ? ` of ${pageCount}` : ""} &middot; First page shown
      </p>

      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${label} fullscreen preview`}
          onClick={() => setIsFullscreen(false)}
        >
          <div
            className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-lg bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
              <p className="truncate text-sm font-medium text-[var(--color-ink)]">{fileName}</p>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                aria-label="Close fullscreen preview"
                className="rounded-md border border-[var(--color-border-strong)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-card)] focus-visible:outline-2"
              >
                Close
              </button>
            </div>
            <div className="overflow-auto p-4">
              <Document file={fileUrl} loading={<PreviewSpinner />}>
                <Page pageNumber={1} width={640} renderAnnotationLayer={false} renderTextLayer={false} />
              </Document>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PreviewSpinner() {
  return (
    <div className="flex h-72 items-center justify-center">
      <span
        className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent"
        aria-hidden="true"
      />
    </div>
  );
}
