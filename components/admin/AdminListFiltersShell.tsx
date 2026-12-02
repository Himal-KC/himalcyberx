import type { ReactNode } from "react";
import { focusRing } from "@/lib/page-data";

export const adminFilterInputClass =
  "mt-1.5 w-full rounded-lg border border-hcx-border bg-hcx-bg px-3.5 py-2.5 text-sm text-hcx-text placeholder:text-hcx-text-secondary/60 transition-colors focus:border-hcx-cyan/50 focus:outline-none focus:ring-2 focus:ring-hcx-cyan/20";

export const adminFilterLabelClass =
  "block text-[11px] font-medium text-hcx-text-secondary";

interface AdminListFiltersShellProps {
  children: ReactNode;
  showReset: boolean;
  onReset: () => void;
  isPending?: boolean;
}

export function AdminListFiltersShell({
  children,
  showReset,
  onReset,
  isPending = false,
}: AdminListFiltersShellProps) {
  return (
    <section className="rounded-3xl border border-hcx-border bg-hcx-card/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-hcx-text">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-hcx-cyan/15 text-[11px] text-hcx-cyan" aria-hidden="true">⌕</span>
          Search &amp; filter
        </h2>
        {showReset ? (
          <button
            type="button"
            onClick={onReset}
            disabled={isPending}
            className={`rounded-full border border-hcx-border px-3 py-1 text-xs font-medium text-hcx-text-secondary hover:border-hcx-cyan/40 hover:text-hcx-text disabled:opacity-60 ${focusRing}`}
          >
            Reset
          </button>
        ) : null}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {children}
      </div>
    </section>
  );
}

interface AdminFilterFieldProps {
  label: string;
  htmlFor: string;
  children: ReactNode;
  className?: string;
}

export function AdminFilterField({
  label,
  htmlFor,
  children,
  className,
}: AdminFilterFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={adminFilterLabelClass}>
        {label}
      </label>
      {children}
    </div>
  );
}
