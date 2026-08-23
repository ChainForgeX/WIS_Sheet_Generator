import StatusBadge from "./StatusBadge";
import { APP_VERSION } from "../utils/constants";

/** Fixed top navigation bar for the enterprise tool shell. */
export default function Navbar() {
  return (
    <header className="border-b border-[var(--color-border)] bg-white">
      <div className="mx-auto flex max-w-[1100px] items-center justify-between px-6 py-3.5">
        <div className="flex items-center gap-3">
          {/* Logo placeholder */}
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--color-primary)] text-sm font-bold text-white"
            aria-hidden="true"
          >
            MS
          </div>
          <div className="leading-tight">
            <p className="text-[15px] font-semibold text-[var(--color-ink)]">
              Maruti Suzuki
            </p>
            <p className="text-xs text-[var(--color-ink-muted)]">
              AI Work Instruction Sheet Generator
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <StatusBadge tone="success">System Operational</StatusBadge>
          <span className="text-xs font-medium text-[var(--color-ink-faint)]">{APP_VERSION}</span>
        </div>
      </div>
    </header>
  );
}
