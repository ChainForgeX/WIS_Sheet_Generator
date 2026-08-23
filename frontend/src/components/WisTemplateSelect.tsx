import type { WisTemplateId } from "../types/App";

export const WIS_TEMPLATE_OPTIONS: { value: WisTemplateId; label: string }[] = [
  { value: "plc-backup-upload", label: "PLC Backup Upload" },
  { value: "long-travel-drive-geared-motor", label: "Long Travel Drive Geared Motor Replacement" },
  {
    value: "clamp-lift-axis-belt-tension",
    label: "Clamp and Lift Axis Belt Tension Measurement and Replacement",
  },
];

interface WisTemplateSelectProps {
  value: WisTemplateId | "";
  onChange: (value: WisTemplateId) => void;
  disabled?: boolean;
}

/** Selects one of the approved WIS workbooks built into the application. */
export default function WisTemplateSelect({ value, onChange, disabled = false }: WisTemplateSelectProps) {
  return (
    <section className="rounded-lg border border-[var(--color-border)] bg-white p-5 shadow-sm">
      <h2 className="text-[15px] font-semibold text-[var(--color-ink)]">Select WIS Sheet</h2>
      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
        Choose the approved WIS format to use for the generated Excel workbook.
      </p>
      <label className="mt-4 block text-sm font-medium text-[var(--color-ink)]" htmlFor="wis-template">
        WIS sheet
      </label>
      <select
        id="wis-template"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value as WisTemplateId)}
        className="mt-2 w-full rounded-md border border-[var(--color-border-strong)] bg-white px-3 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      >
        <option value="" disabled>Select a WIS sheet</option>
        {WIS_TEMPLATE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </section>
  );
}
