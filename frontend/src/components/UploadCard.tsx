import { useRef, useState, type DragEvent } from "react";
import type { UploadedFile } from "../types/App";
import { ACCEPTED_EXTENSION, MAX_FILE_SIZE_LABEL } from "../utils/constants";

interface UploadCardProps {
  title: string;
  description: string;
  uploadedFile: UploadedFile | null;
  errorMessage?: string;
  onFileSelected: (file: File) => void;
  onRemove: () => void;
  inputId: string;
}

/** Upload card supporting drag-and-drop and manual browsing, with validation feedback. */
export default function UploadCard({
  title,
  description,
  uploadedFile,
  errorMessage,
  onFileSelected,
  onRemove,
  inputId,
}: UploadCardProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  const handleBrowseClick = () => inputRef.current?.click();

  return (
    <section className="rounded-lg border border-[var(--color-border)] bg-white p-5 shadow-sm">
      <h2 className="text-[15px] font-semibold text-[var(--color-ink)]">{title}</h2>
      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">{description}</p>

      {!uploadedFile ? (
        <div
          role="button"
          tabIndex={0}
          aria-label={`${title}. ${description} Press Enter to browse for a file, or drag and drop a PDF here.`}
          onClick={handleBrowseClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleBrowseClick();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragActive(true);
          }}
          onDragLeave={() => setIsDragActive(false)}
          onDrop={handleDrop}
          className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed px-4 py-10 text-center transition-colors ${
            isDragActive
              ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
              : "border-[var(--color-border-strong)] bg-[var(--color-surface-card)] hover:border-[var(--color-primary)]"
          }`}
        >
          <UploadIcon />
          <p className="mt-3 text-sm font-medium text-[var(--color-ink)]">
            Drag and drop a PDF here
          </p>
          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            or
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleBrowseClick();
            }}
            className="mt-2 rounded-md border border-[var(--color-border-strong)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-card)] focus-visible:outline-2"
          >
            Browse files
          </button>
          <p className="mt-3 text-[11px] text-[var(--color-ink-faint)]">
            PDF only &middot; up to {MAX_FILE_SIZE_LABEL}
          </p>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={ACCEPTED_EXTENSION}
            title="PDF files only"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileSelected(file);
              e.target.value = "";
            }}
          />
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between rounded-md border border-[var(--color-border)] bg-[var(--color-surface-card)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--color-success-soft)] text-[var(--color-success)]">
              <FileIcon />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[var(--color-ink)]">{uploadedFile.name}</p>
              <p className="text-xs text-[var(--color-ink-muted)]">{uploadedFile.sizeLabel} &middot; Uploaded</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${uploadedFile.name}`}
            className="shrink-0 rounded-md border border-[var(--color-border-strong)] bg-white px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink-muted)] hover:border-[var(--color-error)] hover:text-[var(--color-error)] focus-visible:outline-2"
          >
            Remove
          </button>
        </div>
      )}

      {errorMessage && (
        <p className="mt-2 text-xs font-medium text-[var(--color-error)]" role="alert">
          {errorMessage}
        </p>
      )}
    </section>
  );
}

function UploadIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 16V4M12 4L7 9M12 4l5 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-[var(--color-ink-faint)]"
      />
      <path
        d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-[var(--color-ink-faint)]"
      />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M14 2v6h6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
