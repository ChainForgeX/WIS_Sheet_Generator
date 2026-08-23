import type { ReactNode } from "react";

interface StatusBadgeProps {
  tone?: "neutral" | "success" | "warning" | "error";
  children: ReactNode;
  dot?: boolean;
}

const tones: Record<NonNullable<StatusBadgeProps["tone"]>, string> = {
  neutral: "bg-[var(--color-surface-card)] text-[var(--color-ink-muted)] border-[var(--color-border)]",
  success: "bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/20",
  warning: "bg-[var(--color-warning-soft)] text-[var(--color-warning)] border-[var(--color-warning)]/20",
  error: "bg-[var(--color-error-soft)] text-[var(--color-error)] border-[var(--color-error)]/20",
};

const dotTones: Record<NonNullable<StatusBadgeProps["tone"]>, string> = {
  neutral: "bg-[var(--color-ink-faint)]",
  success: "bg-[var(--color-success)]",
  warning: "bg-[var(--color-warning)]",
  error: "bg-[var(--color-error)]",
};

/** Compact status indicator, e.g. system status in the navbar or success/error states on cards. */
export default function StatusBadge({ tone = "neutral", children, dot = true }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotTones[tone]}`} aria-hidden="true" />}
      {children}
    </span>
  );
}
