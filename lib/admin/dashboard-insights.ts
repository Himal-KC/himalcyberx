import "server-only";

import { getAdminAnalyticsDashboard } from "@/lib/analytics/ga4-dashboard.server";
import type { AdminAnalyticsDashboardData } from "@/lib/analytics/ga4-types";
import { createClient } from "@/lib/supabase/server";

/**
 * Data for the admin overview (bento dashboard). Real data only: content
 * publish dates, auto-publisher jobs and (when configured) Google Analytics.
 */

export type InsightContentType = "article" | "tutorial" | "lab";

export interface PublishedItem {
  type: InsightContentType;
  title: string;
  href: string;
  publishedAt: string;
  /** YYYY-MM-DD in Sydney time. */
  day: string;
}

export interface InsightJob {
  id: string;
  type: InsightContentType;
  topic: string;
  step: string;
  status: "pending" | "running" | "published" | "needs_review" | "failed";
  dryRun: boolean;
  publishedUrl: string | null;
  lastMessage: string | null;
  updatedAt: string | null;
}

export interface DashboardInsights {
  today: string;
  /** Monday..Sunday of the current Sydney week. */
  weekDays: string[];
  published: PublishedItem[];
  weekly: Array<{ label: string; start: string; count: number; current: boolean }>;
  totals: { article: number; tutorial: number; lab: number };
  todayJobs: InsightJob[];
  health: { published: number; finished: number; rate: number | null };
  avgQuality: number | null;
  analytics: AdminAnalyticsDashboardData | null;
  views: { last7: number | null; previous7: number | null };
  sparks: { views: number[]; published: number[]; subscribers: number[]; quality: number[] };
  newSubscribers14: number;
  pipeline: Array<{ key: string; label: string; count: number }>;
  goal: { published: number; target: number; month: string };
  aiUsage: { inputTokens: number; outputTokens: number; images: number; calls: number; pieces: number };
  aiAlert: { kind: "credit" | "auth" | "rate"; message: string; at: string | null } | null;
}

const CREDIT_PATTERN = /no credits remaining|insufficient_quota|exceeded your current quota|billing|credits? (are )?(exhausted|depleted)/i;
const AUTH_PATTERN = /\b401\b|invalid api key|incorrect api key/i;
const RATE_PATTERN = /\b429\b|rate limit/i;

const SYDNEY = "Australia/Sydney";

export function sydneyDay(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SYDNEY,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function addDays(day: string, delta: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

function weekStart(day: string): string {
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return addDays(day, -((weekday + 6) % 7));
}

const PATHS: Record<InsightContentType, string> = {
  article: "/articles/",
  tutorial: "/tutorials/",
  lab: "/cyber-lab/",
};

const WEEKS = 8;

const PIPELINE_STAGES: Array<{ key: string; label: string; steps: string[] }> = [
  { key: "research", label: "Researching", steps: ["research", "improve_research"] },
  { key: "generate", label: "Writing", steps: ["generate", "categorize", "cleanup"] },
  { key: "review", label: "Fact-checking", steps: ["review", "revise", "accept", "readiness"] },
  { key: "image", label: "Cover image", steps: ["image", "publish"] },
];

export async function getDashboardInsights(): Promise<DashboardInsights> {
  const now = new Date();
  const today = sydneyDay(now);
  const thisWeek = weekStart(today);
  const firstWeek = addDays(thisWeek, -7 * (WEEKS - 1));
  const sinceIso = new Date(`${addDays(firstWeek, -1)}T00:00:00Z`).toISOString();
  const weekAgo = addDays(today, -6);

  const supabase = await createClient();

  const loadPublished = async (table: "articles" | "tutorials" | "labs", type: InsightContentType) => {
    const { data } = await supabase
      .from(table)
      .select("title, slug, published_at")
      .eq("status", "published")
      .gte("published_at", sinceIso)
      .order("published_at", { ascending: false })
      .limit(200);
    return (data ?? [])
      .filter((row) => row.published_at)
      .map((row) => ({
        type,
        title: String(row.title),
        href: `${PATHS[type]}${row.slug}`,
        publishedAt: String(row.published_at),
        day: sydneyDay(new Date(String(row.published_at))),
      }));
  };

  const countPublished = async (table: "articles" | "tutorials" | "labs") => {
    const { count } = await supabase
      .from(table)
      .select("id", { count: "exact", head: true })
      .eq("status", "published");
    return count ?? 0;
  };

  const [articles, tutorials, labs, articleTotal, tutorialTotal, labTotal, jobsResult, qualityResult, analyticsResult] =
    await Promise.all([
      loadPublished("articles", "article"),
      loadPublished("tutorials", "tutorial"),
      loadPublished("labs", "lab"),
      countPublished("articles"),
      countPublished("tutorials"),
      countPublished("labs"),
      supabase
        .from("auto_publish_jobs")
        .select("id, run_date, content_type, topic, step, status, dry_run, published_url, log, updated_at")
        .gte("run_date", weekAgo)
        .order("run_date", { ascending: false })
        .limit(60),
      supabase
        .from("articles")
        .select("quality_score")
        .eq("status", "published")
        .not("quality_score", "is", null)
        .order("published_at", { ascending: false })
        .limit(20),
      getAdminAnalyticsDashboard().catch(() => null),
    ]);

  const subscribersResult = await supabase
    .from("subscribers")
    .select("subscribed_at")
    .gte("subscribed_at", new Date(`${addDays(today, -14)}T00:00:00Z`).toISOString())
    .limit(1000);

  const published = [...articles, ...tutorials, ...labs].sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
  );

  const weekly = Array.from({ length: WEEKS }, (_, index) => {
    const start = addDays(firstWeek, index * 7);
    const end = addDays(start, 7);
    const count = published.filter((item) => item.day >= start && item.day < end).length;
    const label = new Date(`${start}T12:00:00Z`).toLocaleDateString("en-AU", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
    return { label, start, count, current: start === thisWeek };
  });

  type JobRow = {
    id: string;
    run_date: string;
    content_type: InsightContentType;
    topic: string;
    step: string;
    status: InsightJob["status"];
    dry_run: boolean | null;
    published_url: string | null;
    log: Array<{ message?: string }> | null;
    updated_at: string | null;
  };
  const allJobs = (jobsResult.data ?? []) as Array<JobRow & { log: Array<{ message?: string; at?: string; ok?: boolean }> | null }>;
  const jobs = allJobs.filter((job) => job.dry_run !== true);

  // Most recent AI-provider error in the last 2 days, unless something succeeded after it.
  let aiAlert: DashboardInsights["aiAlert"] = null;
  const recentEntries = allJobs
    .flatMap((job) => (Array.isArray(job.log) ? job.log : []))
    .filter((entry) => entry.at && Date.parse(entry.at) > Date.now() - 2 * 86_400_000)
    .sort((a, b) => Date.parse(b.at ?? "") - Date.parse(a.at ?? ""));
  for (const entry of recentEntries) {
    const message = String(entry.message ?? "");
    if (entry.ok && /draft written|fact-check pass|cover image created|published/i.test(message)) break;
    if (CREDIT_PATTERN.test(message)) {
      aiAlert = { kind: "credit", message: /openai/i.test(message) ? "OpenAI has no credit left, so nothing can be written or published." : "The AI provider says the quota or credit is used up.", at: entry.at ?? null };
      break;
    }
    if (AUTH_PATTERN.test(message)) {
      aiAlert = { kind: "auth", message: "The AI provider rejected the API key.", at: entry.at ?? null };
      break;
    }
    if (RATE_PATTERN.test(message)) {
      aiAlert = { kind: "rate", message: /gemini/i.test(message) ? "Gemini's free daily limit was hit; jobs retry automatically and the limit resets daily." : "The AI provider is rate-limiting requests; jobs will retry.", at: entry.at ?? null };
      break;
    }
  }
  const toJob = (job: JobRow): InsightJob => ({
    id: job.id,
    type: job.content_type,
    topic: job.topic,
    step: job.step,
    status: job.status,
    dryRun: job.dry_run === true,
    publishedUrl: job.published_url,
    lastMessage: Array.isArray(job.log) && job.log.length > 0 ? String(job.log[job.log.length - 1]?.message ?? "") : null,
    updatedAt: job.updated_at,
  });
  const order: Record<InsightContentType, number> = { article: 0, tutorial: 1, lab: 2 };
  const todayJobs = jobs
    .filter((job) => job.run_date === today)
    .map(toJob)
    .sort((a, b) => order[a.type] - order[b.type]);
  const finished = jobs.filter((job) => job.status === "published" || job.status === "needs_review" || job.status === "failed");
  const publishedJobs = finished.filter((job) => job.status === "published").length;

  const last14 = Array.from({ length: 14 }, (_, index) => addDays(today, index - 13));
  const scores = (qualityResult.data ?? [])
    .map((row) => Number(row.quality_score))
    .filter((value) => Number.isFinite(value) && value > 0);
  const subscriberDays = (subscribersResult.data ?? [])
    .filter((row) => row.subscribed_at)
    .map((row) => sydneyDay(new Date(String(row.subscribed_at))));

  const active = jobs.filter((job) => job.status === "pending" || job.status === "running");
  const pipeline = [
    ...PIPELINE_STAGES.map((stage) => ({
      key: stage.key,
      label: stage.label,
      count: active.filter((job) => stage.steps.includes(job.step)).length,
    })),
    { key: "published", label: "Published", count: publishedJobs },
  ];

  const month = today.slice(0, 7);
  const { data: runs } = await supabase
    .from("agent_runs")
    .select("generation_metadata")
    .gte("created_at", new Date(`${month}-01T00:00:00Z`).toISOString())
    .limit(500);
  const aiUsage = { inputTokens: 0, outputTokens: 0, images: 0, calls: 0, pieces: 0 };
  for (const run of runs ?? []) {
    const usage = ((run.generation_metadata as Record<string, unknown> | null)?.simplePublisher as
      | { usage?: { inputTokens?: number; outputTokens?: number; images?: number; calls?: number } }
      | undefined)?.usage;
    if (!usage) continue;
    aiUsage.inputTokens += usage.inputTokens ?? 0;
    aiUsage.outputTokens += usage.outputTokens ?? 0;
    aiUsage.images += usage.images ?? 0;
    aiUsage.calls += usage.calls ?? 0;
    aiUsage.pieces += 1;
  }
  const [year, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();

  const analytics = analyticsResult && analyticsResult.status === "ok" ? analyticsResult.data : null;
  let last7: number | null = null;
  let previous7: number | null = null;
  if (analytics) {
    const series = [...analytics.viewsOverTime].sort((a, b) => a.date.localeCompare(b.date));
    last7 = analytics.kpis.viewsLast7Days;
    if (series.length >= 14) {
      previous7 = series.slice(-14, -7).reduce((sum, row) => sum + row.views, 0);
    }
  }

  return {
    today,
    weekDays: Array.from({ length: 7 }, (_, index) => addDays(thisWeek, index)),
    published,
    weekly,
    totals: { article: articleTotal, tutorial: tutorialTotal, lab: labTotal },
    todayJobs,
    health: {
      published: publishedJobs,
      finished: finished.length,
      rate: finished.length > 0 ? Math.round((publishedJobs / finished.length) * 100) : null,
    },
    avgQuality: scores.length > 0 ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : null,
    analytics,
    views: { last7, previous7 },
    sparks: {
      views: analytics
        ? [...analytics.viewsOverTime].sort((a, b) => a.date.localeCompare(b.date)).slice(-14).map((row) => row.views)
        : [],
      published: last14.map((day) => published.filter((item) => item.day === day).length),
      subscribers: last14.map((day) => subscriberDays.filter((value) => value === day).length),
      quality: [...scores].reverse(),
    },
    newSubscribers14: subscriberDays.length,
    pipeline,
    aiUsage,
    aiAlert,
    goal: {
      published: published.filter((item) => item.day.startsWith(month)).length,
      target: daysInMonth * 3,
      month: new Date(`${month}-15T12:00:00Z`).toLocaleDateString("en-AU", { month: "long", timeZone: "UTC" }),
    },
  };
}
