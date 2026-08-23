import Button from "./Button";
import { STAGE_LABELS } from "../utils/constants";
import type { GenerationPhase, GenerationStage } from "../types/App";

interface ProgressCardProps {
  canGenerate: boolean;
  phase: GenerationPhase;
  progress: number;
  stage: GenerationStage | null;
  onGenerate: () => void;
}

/** Card 3: triggers generation and shows staged progress while the backend works. */
export default function ProgressCard({ canGenerate, phase, progress, stage, onGenerate }: ProgressCardProps) {
  const isProcessing = phase === "uploading" || phase === "processing";

  return (
    <section className="rounded-lg border border-[var(--color-border)] bg-white p-5 shadow-sm">
      <h2 className="text-[15px] font-semibold text-[var(--color-ink)]">Generate Work Instruction Sheet</h2>
      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
        Uses the machine manual and selected WIS sheet to produce an Excel workbook with the approved layout.
      </p>

      <div className="mt-4">
        {!isProcessing ? (
          <Button onClick={onGenerate} disabled={!canGenerate} className="w-full sm:w-auto">
            Generate Work Instruction Sheet
          </Button>
        ) : (
          <div>
            <div className="flex items-center gap-2">
              <span
                className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[var(--color-ink)]" role="status" aria-live="polite">
                {stage ? STAGE_LABELS[stage] : "Uploading files..."}
              </p>
            </div>

            <div
              className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-card)]"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-[var(--color-primary)] transition-[width] duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-[var(--color-ink-faint)]">{progress}% complete</p>
          </div>
        )}

        {!canGenerate && !isProcessing && (
          <p className="mt-2 text-xs text-[var(--color-ink-faint)]">
            Upload a machine manual and select a WIS sheet to enable generation.
          </p>
        )}
      </div>
    </section>
  );
}
