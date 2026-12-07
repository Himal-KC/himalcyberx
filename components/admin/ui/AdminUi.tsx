import Link from "next/link";
import type { ReactNode } from "react";
import { Sparkline } from "@/components/admin/ui/Sparkline";
import { focusRing } from "@/lib/page-data";

/* Shared building blocks for the admin (Ultraviolet bento style). */

export const adminCard =
  "rounded-3xl border border-hcx-border bg-hcx-card/70 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset]";

export const adminPrimaryButton = `inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#00ff8c] to-[#00c46c] px-4 py-2 text-sm font-semibold text-[#04130e] shadow-[0_10px_30px_-12px_rgba(0,255,140,0.8)] transition hover:brightness-110 ${focusRing}`;

export const adminSecondaryButton = `inline-flex items-center gap-1.5 rounded-full border border-hcx-border bg-hcx-card/60 px-4 py-2 text-sm font-medium text-hcx-text-secondary transition hover:border-hcx-cyan/40 hover:text-hcx-text ${focusRing}`;

interface AdminHeroProps {
  eyebrow: string;
  title: string;
  /** Optional italic accent appended to the title. */
  accent?: string;
  description?: string;
  actions?: ReactNode;
}

export function AdminHero({ eyebrow, title, accent, description, actions }: AdminHeroProps) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="hcx-eyebrow">{`// ${eyebrow.toLowerCase()}`}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-hcx-text">
          {title}
          {accent ? (
            <>
              {" "}
              <span className="text-hcx-cyan [text-shadow:0_0_24px_rgba(0,255,140,0.45)]">{accent}</span>
            </>
          ) : null}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-hcx-text-secondary">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export interface AdminStat {
  label: string;
  value: string | number;
  note?: string;
  href?: string;
  spark?: number[];
  color?: string;
  /** Highlighted (violet gradient) card. */
  highlight?: boolean;
}

function StatBody({ stat }: { stat: AdminStat }) {
  return (
    <>
      <p className={`text-xs ${stat.highlight ? "text-[#04130e]/70" : "text-hcx-text-secondary"}`}>{stat.label}</p>
      <p className={`mt-2 text-3xl font-semibold tracking-tight tabular-nums ${stat.highlight ? "text-[#04130e]" : "text-hcx-text"}`}>
        {stat.value}
      </p>
      {stat.spark ? (
        <div className="mt-2">
          <Sparkline values={stat.spark} color={stat.highlight ? "#04130e" : stat.color ?? "#00ff8c"} />
        </div>
      ) : null}
      {stat.note ? (
        <p className={`mt-1 text-[11px] ${stat.highlight ? "text-[#04130e]/65" : "text-hcx-text-secondary/80"}`}>{stat.note}</p>
      ) : null}
    </>
  );
}

export function AdminStatGrid({ stats }: { stats: AdminStat[] }) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {stats.map((stat) => {
        const className = stat.highlight
          ? `relative block overflow-hidden rounded-3xl bg-gradient-to-br from-[#00ff8c] via-[#00e07c] to-[#00a85a] p-4 shadow-[0_20px_60px_-24px_rgba(0,255,140,0.6)] sm:p-5`
          : `${adminCard} block p-4 sm:p-5`;
        return stat.href ? (
          <Link key={stat.label} href={stat.href} className={`${className} transition-transform hover:-translate-y-0.5 ${focusRing}`}>
            <StatBody stat={stat} />
          </Link>
        ) : (
          <div key={stat.label} className={className}>
            <StatBody stat={stat} />
          </div>
        );
      })}
    </div>
  );
}
