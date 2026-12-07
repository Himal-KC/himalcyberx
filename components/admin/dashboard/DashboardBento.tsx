import Link from "next/link";
import { splitNewsTopic } from "@/lib/auto-publish/news-topic";
import type { ReactNode } from "react";
import type { DashboardInsights, InsightContentType, InsightJob } from "@/lib/admin/dashboard-insights";
import { focusRing } from "@/lib/page-data";
import { ViewsTrendChart } from "@/components/admin/dashboard/ViewsTrendChart";
import { Sparkline } from "@/components/admin/ui/Sparkline";

/*
 * Bento-style admin overview (Ultraviolet dark). All charts are plain SVG
 * rendered on the server from real data.
 */

const TYPE_META: Record<InsightContentType, { label: string; color: string; dot: string }> = {
  article: { label: "Articles", color: "#4FE3C1", dot: "bg-hcx-cyan" },
  tutorial: { label: "Tutorials", color: "#9D8CFF", dot: "bg-[#9D8CFF]" },
  lab: { label: "Labs", color: "#ffb020", dot: "bg-hcx-orange" },
};

const STEPS = ["research", "generate", "review", "image", "publish"] as const;
const STEP_LABEL: Record<string, string> = {
  research: "Researching",
  generate: "Writing",
  review: "Fact-checking",
  image: "Making cover image",
  publish: "Publishing",
  done: "Done",
};

const card = "rounded-3xl border border-hcx-border bg-hcx-card/70 p-5 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset]";
const cardTitle = "text-sm font-semibold text-hcx-text";
const cardSub = "mt-0.5 text-xs text-hcx-text-secondary";

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-AU", { notation: value >= 10000 ? "compact" : "standard" }).format(value);
}

function ChangeBadge({ current, previous }: { current: number | null; previous: number | null }) {
  if (current == null || previous == null || previous === 0) return null;
  const change = Math.round(((current - previous) / previous) * 100);
  const up = change >= 0;
  return (
    <span
      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
        up ? "bg-hcx-green/15 text-hcx-green" : "bg-hcx-red/15 text-hcx-red"
      }`}
    >
      {up ? "+" : ""}
      {change}%
    </span>
  );
}

/* ------------------------------------------------------------------ KPIs */

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

export function DashboardKpiCards({
  insights,
  subscribers,
}: {
  insights: DashboardInsights;
  subscribers: number;
}) {
  const totalPublished = insights.totals.article + insights.totals.tutorial + insights.totals.lab;
  const publishedRecent = sum(insights.sparks.published.slice(-7));
  const publishedPrevious = sum(insights.sparks.published.slice(0, 7));
  const items: Array<{
    label: string;
    value: string;
    note: string;
    badge?: ReactNode;
    href: string;
    spark: number[];
    color: string;
  }> = [
    {
      label: "Page views · 7 days",
      value: insights.views.last7 != null ? formatNumber(insights.views.last7) : "—",
      note: insights.analytics ? "vs previous 7 days" : "Analytics not connected",
      badge: <ChangeBadge current={insights.views.last7} previous={insights.views.previous7} />,
      href: "/admin/analytics",
      spark: insights.sparks.views,
      color: "#4FE3C1",
    },
    {
      label: "Published content",
      value: formatNumber(totalPublished),
      note: `${publishedRecent} in the last 7 days`,
      badge: <ChangeBadge current={publishedRecent} previous={publishedPrevious} />,
      href: "/admin/articles",
      spark: insights.sparks.published,
      color: "#4FE3C1",
    },
    {
      label: "Subscribers",
      value: formatNumber(subscribers),
      note: `${insights.newSubscribers14} new in 14 days`,
      href: "/admin/subscribers",
      spark: insights.sparks.subscribers,
      color: "#ffb020",
    },
    {
      label: "Avg quality score",
      value: insights.avgQuality != null ? String(insights.avgQuality) : "—",
      note: "Last 20 articles",
      href: "/admin/articles",
      spark: insights.sparks.quality,
      color: "#a7f3d0",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className={`${card} group block transition-transform hover:-translate-y-0.5 ${focusRing}`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-hcx-text-secondary">{item.label}</p>
            {item.badge}
          </div>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-hcx-text tabular-nums">{item.value}</p>
          <div className="mt-2">
            <Sparkline values={item.spark} color={item.color} />
          </div>
          <p className="mt-1 text-[11px] text-hcx-text-secondary/80">{item.note}</p>
        </Link>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------- Pipeline */

export function PipelineRow({ insights }: { insights: DashboardInsights }) {
  const max = Math.max(1, ...insights.pipeline.map((stage) => stage.count));
  const colors = ["#a7f3d0", "#4FE3C1", "#2fcf9f", "#ffb020", "#4FE3C1"];
  return (
    <section className={card} aria-label="Auto-publisher pipeline">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className={cardTitle}>Pipeline</h2>
          <p className={cardSub}>Where the auto-publisher&apos;s pieces are · last 7 days</p>
        </div>
        <Link href="#auto-publisher" className={`rounded-full border border-hcx-border px-3 py-1 text-xs text-hcx-text-secondary hover:border-hcx-cyan/40 hover:text-hcx-text ${focusRing}`}>
          View jobs
        </Link>
      </div>
      <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {insights.pipeline.map((stage, index) => {
          const isLast = index === insights.pipeline.length - 1;
          const highlight = !isLast && stage.count > 0;
          return (
            <li
              key={stage.key}
              className={`relative rounded-2xl border p-3 ${
                highlight ? "border-hcx-cyan/40 bg-hcx-cyan/[0.08]" : "border-hcx-border bg-hcx-bg/50"
              }`}
            >
              <p className="flex items-center gap-1.5 text-[11px] text-hcx-text-secondary">
                <span className="h-2 w-2 rounded-full" style={{ background: colors[index] }} />
                {stage.label}
              </p>
              <p className="mt-2 text-2xl font-semibold text-hcx-text tabular-nums">{stage.count}</p>
              <div className="mt-2 h-1.5 rounded-full bg-hcx-border">
                <div className="h-1.5 rounded-full" style={{ width: `${(stage.count / max) * 100}%`, background: colors[index] }} />
              </div>
              {!isLast ? (
                <span className="absolute -right-2.5 top-1/2 hidden -translate-y-1/2 text-hcx-text-secondary/50 lg:block" aria-hidden="true">
                  ›
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ---------------------------------------------------------- Goal ring */

export function MonthlyGoalCard({ insights }: { insights: DashboardInsights }) {
  const { goal } = insights;
  const pct = goal.target > 0 ? Math.min(100, Math.round((goal.published / goal.target) * 100)) : 0;
  const radius = 40;
  const length = 2 * Math.PI * radius;
  return (
    <section className={card} aria-label="Monthly goal">
      <h2 className={cardTitle}>{goal.month} goal</h2>
      <p className={cardSub}>3 pieces a day</p>
      <div className="mt-4 flex items-center justify-center">
        <div className="relative h-36 w-36">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id="hcx-goal" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0%" stopColor="#4FE3C1" />
                <stop offset="100%" stopColor="#4FE3C1" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(169,163,199,0.12)" strokeWidth="9" />
            <circle cx="50" cy="50" r={radius} fill="none" stroke="url(#hcx-goal)" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(pct / 100) * length} ${length}`} />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="text-2xl font-semibold text-hcx-text tabular-nums">{pct}%</p>
              <p className="text-[10px] text-hcx-text-secondary">of target</p>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-xl border border-hcx-border bg-hcx-bg/50 p-2">
          <p className="text-sm font-semibold text-hcx-text tabular-nums">{goal.published}</p>
          <p className="text-[10px] text-hcx-text-secondary">published</p>
        </div>
        <div className="rounded-xl border border-hcx-border bg-hcx-bg/50 p-2">
          <p className="text-sm font-semibold text-hcx-text tabular-nums">{goal.target}</p>
          <p className="text-[10px] text-hcx-text-secondary">target</p>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Gauge */

function Gauge({ value }: { value: number | null }) {
  const pct = Math.max(0, Math.min(100, value ?? 0));
  const radius = 52;
  const length = Math.PI * radius;
  return (
    <svg viewBox="0 0 128 72" className="h-20 w-36" aria-hidden="true">
      <defs>
        <linearGradient id="hcx-gauge" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#22b892" />
          <stop offset="100%" stopColor="#4FE3C1" />
        </linearGradient>
      </defs>
      <path d="M12 64 A52 52 0 0 1 116 64" fill="none" stroke="rgba(169,163,199,0.14)" strokeWidth="10" strokeLinecap="round" />
      <path
        d="M12 64 A52 52 0 0 1 116 64"
        fill="none"
        stroke="url(#hcx-gauge)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${(pct / 100) * length} ${length}`}
      />
    </svg>
  );
}

export function PublisherHealthCard({ insights }: { insights: DashboardInsights }) {
  const { health } = insights;
  return (
    <section className={card} aria-label="Auto-publisher health">
      <div className="flex items-start justify-between">
        <div>
          <h2 className={cardTitle}>Auto-publisher health</h2>
          <p className={cardSub}>Last 7 days</p>
        </div>
        <Link href="#auto-publisher" className={`grid h-7 w-7 place-items-center rounded-full border border-hcx-border text-hcx-text-secondary hover:text-hcx-cyan ${focusRing}`} aria-label="View auto-publisher jobs">
          ↗
        </Link>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-4xl font-semibold tracking-tight text-hcx-text tabular-nums">
            {health.rate != null ? `${health.rate}%` : "—"}
          </p>
          <p className="mt-1 text-xs text-hcx-text-secondary">
            {health.finished > 0 ? `${health.published} of ${health.finished} finished jobs published` : "No finished jobs yet"}
          </p>
        </div>
        <Gauge value={health.rate} />
      </div>
      <div className="mt-4 flex items-center gap-3 text-[11px] text-hcx-text-secondary">
        {(Object.keys(TYPE_META) as InsightContentType[]).map((type) => (
          <span key={type} className="inline-flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${TYPE_META[type].dot}`} />
            {insights.totals[type]} {TYPE_META[type].label.toLowerCase()}
          </span>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------ Highlight card */

const STATUS_DOT: Record<InsightJob["status"], string> = {
  pending: "bg-[#04130e]/30",
  running: "bg-[#04130e] animate-pulse",
  published: "bg-white",
  needs_review: "bg-hcx-orange",
  failed: "bg-hcx-red",
};

export function TodayHighlightCard({ insights }: { insights: DashboardInsights }) {
  const done = insights.todayJobs.filter((job) => job.status === "published").length;
  const total = Math.max(3, insights.todayJobs.length);
  return (
    <section
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4FE3C1] via-[#2fcf9f] to-[#17a57e] p-5 text-[#04130e] shadow-[0_20px_60px_-20px_rgba(79,227,193,0.55)]"
      aria-label="Today's publishing"
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/25 blur-2xl" />
      <div className="relative flex items-start justify-between">
        <h2 className="text-sm font-semibold">
          Today&apos;s
          <br />
          publishing
        </h2>
        <Link href="#auto-publisher" className={`grid h-7 w-7 place-items-center rounded-full bg-[#04130e]/10 text-[#04130e] hover:bg-[#04130e]/20 ${focusRing}`} aria-label="Open the auto-publisher">
          ↗
        </Link>
      </div>
      <ul className="relative mt-4 space-y-1.5 text-xs">
        {insights.todayJobs.length === 0 ? (
          <li className="text-[#04130e]/70">Jobs start shortly after midnight.</li>
        ) : (
          insights.todayJobs.slice(0, 3).map((job) => (
            <li key={job.id} className="flex items-center gap-2">
              <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[job.status]}`} />
              <span className="truncate">{TYPE_META[job.type].label.replace(/s$/, "")}: {splitNewsTopic(job.topic).headline}</span>
            </li>
          ))
        )}
      </ul>
      <div className="relative mt-5 flex items-end gap-2">
        <p className="text-5xl font-semibold tracking-tight tabular-nums">
          {done}
          <span className="text-2xl text-[#04130e]/60">/{total}</span>
        </p>
        <p className="mb-1.5 text-[11px] leading-tight text-[#04130e]/70">
          published
          <br />
          today
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Live job */

export function LiveJobCard({ insights }: { insights: DashboardInsights }) {
  const live =
    insights.todayJobs.find((job) => job.status === "running") ??
    insights.todayJobs.find((job) => job.status === "pending") ??
    null;
  const stepIndex = live ? Math.max(0, STEPS.indexOf(live.step as (typeof STEPS)[number])) : 0;

  return (
    <section className={card} aria-label="Working on now">
      <div className="flex items-start justify-between">
        <div>
          <h2 className={cardTitle}>Working on now</h2>
          <p className={cardSub}>{live ? TYPE_META[live.type].label.replace(/s$/, "") : "Auto-publisher"}</p>
        </div>
        {live ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-hcx-cyan/15 px-2 py-0.5 text-[10px] font-semibold text-hcx-cyan">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-hcx-cyan" />
            Live
          </span>
        ) : null}
      </div>
      {live ? (
        <>
          <div className="mt-4 rounded-2xl border border-hcx-border bg-hcx-bg/60 p-3">
            <p className="line-clamp-2 text-sm font-medium text-hcx-text">{splitNewsTopic(live.topic).headline}</p>
            <p className="mt-1 text-xs text-hcx-cyan">{STEP_LABEL[live.step] ?? live.step}…</p>
          </div>
          <ol className="mt-4 grid grid-cols-5 gap-1.5" aria-label={`Step ${stepIndex + 1} of ${STEPS.length}`}>
            {STEPS.map((step, index) => (
              <li
                key={step}
                className={`h-1.5 rounded-full ${index < stepIndex ? "bg-hcx-green" : index === stepIndex ? "bg-hcx-cyan" : "bg-hcx-border"}`}
                title={STEP_LABEL[step]}
              />
            ))}
          </ol>
        </>
      ) : (
        <p className="mt-6 text-sm text-hcx-text-secondary">
          {insights.todayJobs.length > 0 ? "All of today's pieces are finished." : "Nothing running right now."}
        </p>
      )}
    </section>
  );
}

/* ------------------------------------------------------------ Countries */

export function ReadersByCountryCard({ insights }: { insights: DashboardInsights }) {
  const countries = (insights.analytics?.countries ?? []).slice(0, 4);
  const max = Math.max(1, ...countries.map((row) => row.value));
  return (
    <section className={card} aria-label="Readers by country">
      <div className="flex items-start justify-between">
        <div>
          <h2 className={cardTitle}>Readers by country</h2>
          <p className={cardSub}>Last 30 days</p>
        </div>
        <Link href="/admin/analytics" className={`grid h-7 w-7 place-items-center rounded-full border border-hcx-border text-hcx-text-secondary hover:text-hcx-cyan ${focusRing}`} aria-label="Open analytics">
          ↗
        </Link>
      </div>
      {countries.length === 0 ? (
        <p className="mt-6 text-sm text-hcx-text-secondary">Analytics data isn&apos;t available yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {countries.map((row) => (
            <li key={row.name}>
              <div className="flex items-center justify-between text-xs">
                <span className="text-hcx-text">{row.name}</span>
                <span className="tabular-nums text-hcx-text-secondary">{formatNumber(row.value)}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-hcx-border">
                <div className="h-1.5 rounded-full bg-gradient-to-r from-[#22b892] to-[#4FE3C1]" style={{ width: `${Math.max(4, (row.value / max) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ----------------------------------------------------------- Bar chart */

export function WeeklyPublishingChart({ insights }: { insights: DashboardInsights }) {
  const max = Math.max(3, ...insights.weekly.map((week) => week.count));
  return (
    <section className={card} aria-label="Published per week">
      <div className="flex items-start justify-between">
        <div>
          <h2 className={cardTitle}>Published per week</h2>
          <p className={cardSub}>Articles, tutorials and labs · last 8 weeks</p>
        </div>
      </div>
      <div className="mt-5 flex h-48 items-end gap-2 sm:gap-3">
        {insights.weekly.map((week) => {
          const height = Math.max(6, (week.count / max) * 100);
          return (
            <div key={week.start} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              {week.current ? (
                <span className="rounded-full bg-hcx-text px-2 py-0.5 text-[10px] font-semibold text-hcx-bg tabular-nums">{week.count}</span>
              ) : (
                <span className="text-[10px] text-hcx-text-secondary tabular-nums">{week.count || ""}</span>
              )}
              <div
                className={`w-full max-w-10 rounded-full ${
                  week.current
                    ? "bg-gradient-to-t from-[#17a57e] to-[#4FE3C1] shadow-[0_10px_30px_-8px_rgba(79,227,193,0.7)]"
                    : "bg-[repeating-linear-gradient(135deg,rgba(169,163,199,0.16)_0_4px,rgba(169,163,199,0.06)_4px_8px)]"
                }`}
                style={{ height: `${height}%` }}
                title={`Week of ${week.label}: ${week.count} published`}
              />
              <span className="text-[10px] text-hcx-text-secondary">{week.label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Calendar */

export function PublishingCalendar({ insights }: { insights: DashboardInsights }) {
  const types = Object.keys(TYPE_META) as InsightContentType[];
  const first = new Date(`${insights.weekDays[0]}T12:00:00Z`);
  const title = first.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <section className={`${card} overflow-hidden`} aria-label="Publishing calendar">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className={cardTitle}>Publishing calendar</h2>
          <p className={cardSub}>Week of {title}</p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-hcx-text-secondary">
          {types.map((type) => (
            <span key={type} className="inline-flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${TYPE_META[type].dot}`} />
              {TYPE_META[type].label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 -mx-1 overflow-x-auto px-1">
        <div className="grid min-w-[30rem] grid-cols-[4.5rem_repeat(7,minmax(0,1fr))] items-center gap-y-3">
          <span />
          {insights.weekDays.map((day) => {
            const date = new Date(`${day}T12:00:00Z`);
            const isToday = day === insights.today;
            return (
              <span
                key={day}
                className={`mx-auto rounded-full px-2.5 py-1 text-center text-[11px] ${
                  isToday ? "bg-hcx-text font-semibold text-hcx-bg" : "text-hcx-text-secondary"
                }`}
              >
                {date.toLocaleDateString("en-AU", { weekday: "short", timeZone: "UTC" })} {date.getUTCDate()}
              </span>
            );
          })}

          {types.map((type) => (
            <div key={type} className="contents">
              <span className="text-[11px] text-hcx-text-secondary">{TYPE_META[type].label}</span>
              {insights.weekDays.map((day) => {
                const items = insights.published.filter((item) => item.type === type && item.day === day);
                const future = day > insights.today;
                return (
                  <div key={day} className="flex justify-center">
                    {items.length > 0 ? (
                      <Link
                        href={items[0].href}
                        target="_blank"
                        className={`grid h-8 w-8 place-items-center rounded-full ${focusRing}`}
                        style={{ background: `${TYPE_META[type].color}33` }}
                        title={items.map((item) => item.title).join("\n")}
                      >
                        <span className="h-3 w-3 rounded-full" style={{ background: TYPE_META[type].color, boxShadow: `0 0 0 4px ${TYPE_META[type].color}22` }} />
                      </Link>
                    ) : (
                      <span className={`h-8 w-8 rounded-full border ${future ? "border-dashed border-hcx-border" : "border-hcx-border/70"}`} />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- Up next */

const STATUS_TEXT: Record<InsightJob["status"], { label: string; className: string }> = {
  pending: { label: "Queued", className: "bg-white/10 text-white/70" },
  running: { label: "In progress", className: "bg-hcx-cyan/20 text-hcx-cyan" },
  published: { label: "Published", className: "bg-hcx-green/20 text-hcx-green" },
  needs_review: { label: "Needs review", className: "bg-hcx-orange/20 text-hcx-orange" },
  failed: { label: "Failed", className: "bg-hcx-red/20 text-hcx-red" },
};

export function TodayAgendaCard({ insights }: { insights: DashboardInsights }) {
  return (
    <section className="rounded-3xl border border-hcx-border bg-[#0e0f12] p-5" aria-label="Today's agenda">
      <div className="flex items-center justify-between">
        <h2 className={cardTitle}>Today&apos;s agenda</h2>
        <span className="text-[11px] text-hcx-text-secondary">Sydney time</span>
      </div>
      {insights.todayJobs.length === 0 ? (
        <p className="mt-4 text-sm text-hcx-text-secondary">Today&apos;s jobs haven&apos;t been created yet.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {insights.todayJobs.map((job) => (
            <li key={job.id} className="rounded-2xl border border-hcx-border bg-hcx-card/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-hcx-text-secondary">
                  <span className={`h-2 w-2 rounded-full ${TYPE_META[job.type].dot}`} />
                  {TYPE_META[job.type].label.replace(/s$/, "")}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_TEXT[job.status].className}`}>
                  {STATUS_TEXT[job.status].label}
                </span>
              </div>
              <p className="mt-1.5 line-clamp-2 text-sm text-hcx-text">{splitNewsTopic(job.topic).headline}</p>
              {job.publishedUrl ? (
                <Link href={job.publishedUrl} target="_blank" className={`mt-1 inline-block text-xs text-hcx-cyan hover:underline ${focusRing}`}>
                  View live ↗
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ----------------------------------------------------------- Trend line */

export function ViewsTrendCard({ insights }: { insights: DashboardInsights }) {
  const series = [...(insights.analytics?.viewsOverTime ?? [])]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30);

  return (
    <section className={card} aria-label="Page views trend">
      <div className="flex items-start justify-between">
        <div>
          <h2 className={cardTitle}>Page views</h2>
          <p className={cardSub}>Daily views · last 30 days · tap the chart for a day</p>
        </div>
        {insights.analytics ? (
          <p className="text-right text-xs text-hcx-text-secondary">
            <span className="block text-lg font-semibold text-hcx-text tabular-nums">
              {formatNumber(insights.analytics.kpis.viewsLast30Days)}
            </span>
            total
          </p>
        ) : null}
      </div>
      {series.length < 2 ? (
        <p className="mt-6 text-sm text-hcx-text-secondary">Analytics data isn&apos;t available yet.</p>
      ) : (
        <ViewsTrendChart series={series} />
      )}
    </section>
  );
}

/* ------------------------------------------------------------ Ring chart */

export function ContentMixCard({ insights }: { insights: DashboardInsights }) {
  const types = Object.keys(TYPE_META) as InsightContentType[];
  const total = types.reduce((sum, type) => sum + insights.totals[type], 0);
  const max = Math.max(1, ...types.map((type) => insights.totals[type]));
  const rings = [44, 34, 24];

  return (
    <section className={card} aria-label="Content mix">
      <div>
        <h2 className={cardTitle}>Content library</h2>
        <p className={cardSub}>Published pieces by type</p>
      </div>
      <div className="mt-4 flex items-center gap-5">
        <svg viewBox="0 0 100 100" className="h-36 w-36 shrink-0 -rotate-90" role="img" aria-label="Published content by type">
          {types.map((type, index) => {
            const radius = rings[index];
            const length = 2 * Math.PI * radius;
            const share = insights.totals[type] / max;
            return (
              <g key={type}>
                <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(169,163,199,0.1)" strokeWidth="7" />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={TYPE_META[type].color}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.max(0.02, share * 0.92) * length} ${length}`}
                />
              </g>
            );
          })}
        </svg>
        <div className="min-w-0 flex-1">
          <p className="text-3xl font-semibold tracking-tight text-hcx-text tabular-nums">{total}</p>
          <p className="text-xs text-hcx-text-secondary">published in total</p>
          <ul className="mt-3 space-y-1.5 text-xs">
            {types.map((type) => (
              <li key={type} className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-hcx-text-secondary">
                  <span className={`h-2 w-2 rounded-full ${TYPE_META[type].dot}`} />
                  {TYPE_META[type].label}
                </span>
                <span className="tabular-nums text-hcx-text">{insights.totals[type]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ AI usage */

export function AiUsageCard({ insights }: { insights: DashboardInsights }) {
  const { aiUsage, aiAlert } = insights;
  const tokens = aiUsage.inputTokens + aiUsage.outputTokens;
  const inputShare = tokens > 0 ? (aiUsage.inputTokens / tokens) * 100 : 0;
  return (
    <section className={card} aria-label="AI usage">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className={cardTitle}>AI usage</h2>
          <p className={cardSub}>{insights.goal.month} · auto-publisher</p>
        </div>
        {aiAlert ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-hcx-red/15 px-2 py-0.5 text-[10px] font-semibold text-hcx-red">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-hcx-red" />
            Action needed
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-hcx-green/15 px-2 py-0.5 text-[10px] font-semibold text-hcx-green">
            <span className="h-1.5 w-1.5 rounded-full bg-hcx-green" />
            Healthy
          </span>
        )}
      </div>

      {aiAlert ? (
        <div className="mt-4 rounded-2xl border border-hcx-red/40 bg-hcx-red/10 p-3">
          <p className="text-sm font-medium text-hcx-text">{aiAlert.message}</p>
          {aiAlert.kind === "credit" ? (
            <a
              href="https://platform.openai.com/settings/organization/billing/overview"
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-2 inline-block text-xs font-semibold text-hcx-red hover:underline ${focusRing}`}
            >
              Top up OpenAI credit ↗
            </a>
          ) : null}
        </div>
      ) : null}

      <p className="mt-4 text-3xl font-semibold tracking-tight text-hcx-text tabular-nums">{formatNumber(tokens)}</p>
      <p className="text-xs text-hcx-text-secondary">tokens this month</p>
      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-hcx-border" aria-hidden="true">
        <div className="h-full bg-hcx-cyan" style={{ width: `${inputShare}%` }} />
        <div className="h-full bg-[#9D8CFF]" style={{ width: `${100 - inputShare}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-hcx-text-secondary">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-hcx-cyan" />Read {formatNumber(aiUsage.inputTokens)}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#9D8CFF]" />Written {formatNumber(aiUsage.outputTokens)}</span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[
          { label: "pieces", value: aiUsage.pieces },
          { label: "AI calls", value: aiUsage.calls },
          { label: "images", value: aiUsage.images },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-hcx-border bg-hcx-bg/50 p-2">
            <p className="text-sm font-semibold text-hcx-text tabular-nums">{item.value}</p>
            <p className="text-[10px] text-hcx-text-secondary">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------- Review teaser */

export function ReviewDeskTeaser({ count, latest }: { count: number; latest: string | null }) {
  return (
    <Link
      href="/admin/review"
      className={`${card} group flex flex-col justify-between transition-transform hover:-translate-y-0.5 ${focusRing}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <h2 className={cardTitle}>Review Desk</h2>
          <p className={cardSub}>Drafts waiting for your sign-off</p>
        </div>
        <span className="grid h-7 w-7 place-items-center rounded-full border border-hcx-border text-hcx-text-secondary group-hover:text-hcx-cyan">↗</span>
      </div>
      <div className="mt-6 flex items-end gap-3">
        <p className="text-5xl font-semibold tracking-tight text-hcx-text tabular-nums">{count}</p>
        <p className="mb-2 text-xs text-hcx-text-secondary">{count === 1 ? "draft" : "drafts"} to review</p>
      </div>
      <p className="mt-3 line-clamp-1 text-xs text-hcx-text-secondary">
        {latest ? `Latest: ${latest}` : "All caught up."}
      </p>
    </Link>
  );
}
