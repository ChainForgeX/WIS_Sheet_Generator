interface LoadingOverlayProps {
  active: boolean;
  message?: string;
}

/** Blocking overlay shown while a request is in flight, to prevent duplicate submissions. */
export default function LoadingOverlay({ active, message = "Working..." }: LoadingOverlayProps) {
  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-white/60 backdrop-blur-[1px]"
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      <div className="flex items-center gap-3 rounded-md border border-[var(--color-border)] bg-white px-4 py-3 shadow-sm">
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent"
          aria-hidden="true"
        />
        <span className="text-sm font-medium text-[var(--color-ink)]">{message}</span>
      </div>
    </div>
  );
}
