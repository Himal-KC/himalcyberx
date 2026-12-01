import { securityUpdateMessage } from "@/lib/sample-data";

export function SecurityUpdateBar() {
  return (
    <div
      className="border-b border-hcx-border/80 bg-hcx-bg-secondary/70"
      role="region"
      aria-label="Security update"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-hcx-green/25 bg-hcx-green/[0.08] px-2.5 py-0.5 font-tech text-[10px] font-medium uppercase tracking-[0.14em] text-hcx-green sm:text-[11px]">
          <span
            className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-hcx-green"
            aria-hidden="true"
          />
          Signal
        </span>

        <p className="min-w-0 flex-1 truncate text-[13px] text-hcx-text-secondary">
          {securityUpdateMessage}
        </p>
      </div>
    </div>
  );
}
