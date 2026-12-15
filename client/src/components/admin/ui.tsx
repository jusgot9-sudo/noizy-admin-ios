import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export const inputClass =
  "h-11 w-full rounded-md border border-line bg-raised px-3 text-sm text-white outline-none transition placeholder:text-fg-muted/60 focus:border-brand/70 disabled:opacity-60";

export const textareaClass =
  "min-h-24 w-full rounded-md border border-line bg-raised px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-fg-muted/60 focus:border-brand/70";

export const selectClass =
  "h-11 w-full rounded-md border border-line bg-raised px-3 text-sm text-white outline-none transition focus:border-brand/70";

export const btnPrimary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-soft disabled:opacity-50";

export const btnGhost =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-line bg-surface px-4 text-sm font-medium text-white transition hover:border-brand/50 hover:bg-raised disabled:opacity-50";

export const btnDanger =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-brand/40 bg-brand/10 px-4 text-sm font-medium text-brand-soft transition hover:bg-brand/20 disabled:opacity-50";

export const cardClass = "rounded-xl border border-line bg-surface";

export function Switch({
  checked,
  onChange,
  disabled = false,
  label,
  size = "md",
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label: string;
  size?: "sm" | "md";
}) {
  const track = size === "sm" ? "h-5 w-9" : "h-6 w-11";
  const knob = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const travel = size === "sm" ? "translate-x-[19px]" : "translate-x-[23px]";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex flex-none items-center rounded-full border transition duration-200 disabled:opacity-50 ${track} ${
        checked
          ? "border-brand bg-brand shadow-[0_0_18px_rgba(255,43,28,0.45)]"
          : "border-line bg-[#1a1a1a]"
      }`}
    >
      <span
        className={`${knob} rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? travel : "translate-x-[3px]"
        }`}
      />
    </button>
  );
}

export function ControlRow({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
  disabled = false,
  onLabel = "Live",
  offLabel = "Off",
  compact = false,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  onLabel?: string;
  offLabel?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-lg border transition duration-200 ${
        compact ? "px-3 py-2.5" : "p-3.5"
      } ${
        checked
          ? "border-brand/30 bg-brand/[0.055] shadow-[inset_0_0_24px_rgba(255,43,28,0.05)]"
          : "border-line bg-black/25"
      }`}
    >
      <span
        className={`grid flex-none place-items-center rounded-md border ${
          compact ? "h-8 w-8" : "h-9 w-9"
        } ${
          checked
            ? "border-brand/40 bg-brand/10 text-brand shadow-[0_0_16px_rgba(255,43,28,0.18)]"
            : "border-line bg-raised text-fg-muted"
        }`}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-white">{title}</p>
          <span
            className={`flex-none rounded-full border px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.08em] ${
              checked
                ? "border-brand/40 bg-brand/10 text-brand-soft"
                : "border-line bg-raised text-fg-muted"
            }`}
          >
            {checked ? onLabel : offLabel}
          </span>
        </div>
        {description ? <p className="mt-0.5 line-clamp-1 text-[11px] text-fg-muted">{description}</p> : null}
      </div>
      <Switch checked={checked} onChange={onChange} disabled={disabled} label={title} size={compact ? "sm" : "md"} />
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-fg-muted">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[11px] text-fg-muted">{hint}</span> : null}
    </label>
  );
}

export function AdminSectionHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-fg-muted">{description}</p> : null}
      </div>
      {action ? <div className="flex flex-wrap gap-2">{action}</div> : null}
    </div>
  );
}

export function StatusBadge({ tone, children }: { tone: "ok" | "muted" | "brand"; children: ReactNode }) {
  const styles =
    tone === "ok"
      ? "border-ok/40 bg-ok/10 text-ok"
      : tone === "brand"
        ? "border-brand/40 bg-brand/10 text-brand-soft"
        : "border-line bg-raised text-fg-muted";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.1em] ${styles}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
      <p className="font-display text-lg font-semibold text-white">{title}</p>
      {body ? <p className="mx-auto mt-2 max-w-md text-sm text-fg-muted">{body}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-white/30 border-t-white ${className}`}
      aria-hidden="true"
    />
  );
}
