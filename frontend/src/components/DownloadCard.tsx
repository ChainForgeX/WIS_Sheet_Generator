import Button from "./Button";
import StatusBadge from "./StatusBadge";
import type { GenerationPhase } from "../types/App";

interface DownloadCardProps {
  phase: GenerationPhase;
  downloadUrl: string | null;
  errorMessage: string | null;
  onGenerateAgain: () => void;
}

/** Displays the generated WIS section: empty state, ready state with preview, or error state. */
export default function DownloadCard({
  phase,
  downloadUrl,
  errorMessage,
  onGenerateAgain,
}: DownloadCardProps) {
  const fileName = "Work_Instruction_Sheet_Generated.xlsx";

  if (phase === "error") {
    return (
      <section className="rounded-lg border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-[var(--color-ink)]">Generation failed</h2>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">{errorMessage}</p>
          </div>
          <StatusBadge tone="error">Failed</StatusBadge>
        </div>
        <Button variant="secondary" onClick={onGenerateAgain} className="mt-4">
          Try Again
        </Button>
      </section>
    );
  }

  if (phase !== "complete" || !downloadUrl) {
    return (
      <section className="rounded-lg border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-card)] p-5 text-center">
        <p className="text-sm text-[var(--color-ink-muted)]">No WIS generated yet.</p>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-[var(--color-border)] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-[var(--color-ink)]">Generated Work Instruction Sheet</h2>
        <StatusBadge tone="success">Generated</StatusBadge>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[240px_1fr]">
        <div className="flex h-56 items-center justify-center overflow-hidden rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
          <ExcelIcon />
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <p className="text-sm text-[var(--color-ink)]">{fileName}</p>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              Formatted using the selected WIS sheet as a spreadsheet.
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <a href={downloadUrl} download={fileName}>
              <Button variant="primary">Download Excel</Button>
            </a>
            <Button variant="ghost" onClick={onGenerateAgain}>
              Generate Again
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

/** react-pdf can't render .xlsx, so the Excel result gets a static file glyph instead of a thumbnail. */
function ExcelIcon() {
  return (
    <div className="flex flex-col items-center gap-2 text-[var(--color-ink-muted)]">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M15 2v5h5" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M8.5 12.5 15.5 19M15.5 12.5 8.5 19"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-xs font-medium">.xlsx</span>
    </div>
  );
}
