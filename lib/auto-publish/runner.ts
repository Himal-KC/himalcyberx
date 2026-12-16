import "server-only";
import { revalidatePath } from "next/cache";

import {
  jaccardTokenSimilarity,
  tokenizeAwarenessText,
} from "@/lib/agent/content-awareness";
import { applyRecommendedArticleCategoryToDraft } from "@/lib/agent/category/apply-article-category";
import { runDeterministicAgentDraftCleanup } from "@/lib/agent/content/deterministic-cleanup-engine";
import { runAgentGeneration } from "@/lib/agent/generation/engine";
import { runAgentFeaturedImageGeneration } from "@/lib/agent/image/engine";
import { imageProviderName, textProvider } from "@/lib/auto-publish/ai-providers";
import { encodeNewsTopic } from "@/lib/auto-publish/news-topic";
import { BREAKING_NEWS_TOPICS, RETIRED_BREAKING_TOPICS } from "@/lib/auto-publish/breaking-news";
import { findFreshNewsStories } from "@/lib/agent/research/tavily";
import { runAgentContentPublication } from "@/lib/agent/publish/engine";
import { runAgentReadinessEvaluation } from "@/lib/agent/readiness/engine";
import { listRecentKevEntries } from "@/lib/agent/research/cisa-kev";
import { runAgentResearch } from "@/lib/agent/research/engine";
import { hasTavilyApiKey } from "@/lib/agent/research/env";
import { runAgentResearchImprovement } from "@/lib/agent/research/improve-research-engine";
import { acceptAgentReviewFindings } from "@/lib/agent/review/accept-review";
import { runPhase5AutomaticSafeRevision } from "@/lib/agent/review/automatic-revision-engine";
import { runAgentReview } from "@/lib/agent/review/engine";
import { HCX_ADMIN_ROLE, getConfiguredAdminEmail } from "@/lib/supabase/admin-access";
import type { createClient } from "@/lib/supabase/server";
import { createServiceServerClient, hasServiceRoleEnv } from "@/lib/supabase/service-server";
import type { AgentContentType } from "@/lib/supabase/types";
import { runSimpleStep } from "@/lib/auto-publish/simple-pipeline";
import {
  ARTICLE_FALLBACK_TOPICS,
  LAB_TOPICS,
  TUTORIAL_TOPICS,
} from "@/lib/auto-publish/topics";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type AgentSupabase = Awaited<ReturnType<typeof createClient>>;
type ServiceSupabase = ReturnType<typeof createServiceServerClient>;

export const AUTO_PUBLISH_CONTENT_TYPES: readonly AgentContentType[] = [
  "article",
  "tutorial",
  "lab",
];

export type AutoPublishStep =
  | "research"
  | "improve_research"
  | "generate"
  | "categorize"
  | "review"
  | "cleanup"
  | "revise"
  | "accept"
  | "image"
  | "readiness"
  | "publish"
  | "done";

export type AutoPublishStatus =
  | "pending"
  | "running"
  | "published"
  | "needs_review"
  | "failed";

interface AutoPublishJob {
  id: string;
  run_date: string;
  content_type: AgentContentType;
  topic: string;
  agent_run_id: string | null;
  step: AutoPublishStep;
  status: AutoPublishStatus;
  attempts: number;
  revision_attempts: number;
  research_improvements: number;
  topic_swaps: number;
  tried_topics: string[];
  log: AutoPublishLogEntry[];
  /** Test run: full pipeline, but never publishes. */
  dry_run?: boolean;
}

interface AutoPublishLogEntry {
  at: string;
  step: AutoPublishStep;
  ok: boolean;
  message: string;
}

interface StepResult {
  next: AutoPublishStep;
  status?: AutoPublishStatus;
  message: string;
  patch?: Partial<Pick<AutoPublishJob, "agent_run_id" | "revision_attempts" | "research_improvements" | "topic" | "topic_swaps" | "tried_topics">> & {
    published_url?: string | null;
  };
  /** True when the step failed and should be retried. */
  retry?: boolean;
}

export interface AutoPublishTickSummary {
  ok: boolean;
  date: string;
  createdJobs: string[];
  processed: Array<{ jobId: string; contentType: string; step: string; message: string }>;
  remaining: number;
  error?: string;
}

const JOBS_TABLE = "auto_publish_jobs";
const MAX_STEP_ATTEMPTS = 3;
const MAX_RESEARCH_IMPROVEMENTS = 2;
const MAX_REVISIONS = 2;
const MAX_TOPIC_SWAPS = 3;
const LOCK_MINUTES = 6;
/**
 * Only start another round of steps while under this budget. Heavy steps
 * (research, writing, review, image) take far longer than this, so a tick
 * never chains two heavy steps and stays inside Vercel's 300s limit.
 */
const TICK_BUDGET_MS = 15_000;
/** Jobs advanced in parallel per round (one per content type). */
const PARALLEL_JOBS = 3;
/** Gemini's free tier allows few requests per minute: run one job at a time. */
const GEMINI_PARALLEL_JOBS = 1;
const RATE_LIMIT_WAIT_MINUTES = 10;
const DUPLICATE_SIMILARITY = 0.55;

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

export function sydneyDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Australia/Sydney",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function trimMessage(message: string): string {
  return message.replace(/\s+/g, " ").trim().slice(0, 1200);
}

function asAgentClient(client: ServiceSupabase): AgentSupabase {
  return client as unknown as AgentSupabase;
}

async function resolveAdminUserId(service: ServiceSupabase): Promise<string | null> {
  const configuredEmail = getConfiguredAdminEmail();
  const { data, error } = await service.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (error || !data) {
    return null;
  }

  const admin = data.users.find((user) => {
    if (user.app_metadata?.role !== HCX_ADMIN_ROLE) {
      return false;
    }
    if (!configuredEmail) {
      return true;
    }
    return user.email?.trim().toLowerCase() === configuredEmail;
  });

  return admin?.id ?? null;
}

/* -------------------------------------------------------------------------- */
/* Topic selection                                                            */
/* -------------------------------------------------------------------------- */

interface ExistingCoverage {
  titles: Set<string>[];
  text: string;
}

async function loadExistingCoverage(
  service: ServiceSupabase,
  contentType: AgentContentType,
): Promise<ExistingCoverage> {
  const table =
    contentType === "article" ? "articles" : contentType === "tutorial" ? "tutorials" : "labs";

  const [content, runs, jobs] = await Promise.all([
    service.from(table).select("title").limit(1000),
    service.from("agent_runs").select("topic").eq("content_type", contentType).limit(1000),
    service.from(JOBS_TABLE).select("topic, tried_topics").eq("content_type", contentType).limit(1000),
  ]);

  const phrases: string[] = [];
  for (const row of content.data ?? []) {
    if (typeof row.title === "string") phrases.push(row.title);
  }
  for (const row of runs.data ?? []) {
    if (typeof row.topic === "string") phrases.push(row.topic);
  }
  for (const row of jobs.data ?? []) {
    if (typeof row.topic === "string") phrases.push(row.topic);
    if (Array.isArray(row.tried_topics)) {
      for (const topic of row.tried_topics) {
        if (typeof topic === "string") phrases.push(topic);
      }
    }
  }

  return {
    titles: phrases.map((phrase) => new Set(tokenizeAwarenessText(phrase))),
    text: phrases.join("\n").toUpperCase(),
  };
}

const SUBJECT_STOP = new Set([
  "the", "and", "for", "are", "its", "has", "how", "why", "who", "new", "now", "out", "off", "via",
  "after", "with", "from", "into", "over", "under", "about", "their", "your", "this", "that", "what", "when",
  "warns", "says", "said", "confirms", "reveals", "discloses", "investigating", "claims", "shuts", "down",
  "second", "first", "third", "critical", "actively", "active", "exploited", "exploitation", "exploit",
  "attack", "attacks", "attackers", "cyber", "cyberattack", "security", "flaw", "flaws", "bug", "bugs",
  "vulnerability", "vulnerabilities", "zero-day", "patch", "patches", "patched", "fix", "fixes", "update",
  "data", "breach", "leak", "hackers", "hacker", "hacked", "ransomware", "malware", "online", "customer",
  "customers", "users", "company", "million", "billion", "report", "battles", "targets", "targeted",
]);

/** Distinctive words of a headline (names, products, places), minus news filler. */
function subjectWords(text: string): Set<string> {
  const words = new Set<string>();
  for (const raw of text.split(/[^A-Za-z0-9-]+/)) {
    const lower = raw.toLowerCase();
    if (lower.length >= 3 && !SUBJECT_STOP.has(lower) && !/^\d+$/.test(lower)) words.add(lower);
  }
  return words;
}

/**
 * Recent articles (last 7 days): their headlines and every CVE id in them,
 * so the same story from another outlet isn't covered twice.
 */
async function loadRecentArticleSubjects(service: ServiceSupabase): Promise<{ titles: string[]; cves: Set<string> }> {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await service
    .from("articles")
    .select("title, excerpt, content")
    .gte("created_at", since)
    .limit(200);
  const titles: string[] = [];
  const cves = new Set<string>();
  for (const row of data ?? []) {
    titles.push(String(row.title ?? ""));
    const text = `${row.title ?? ""} ${row.excerpt ?? ""} ${String(row.content ?? "").slice(0, 6000)}`;
    for (const cve of text.match(/CVE-\d{4}-\d{4,7}/gi) ?? []) cves.add(cve.toUpperCase());
  }
  return { titles, cves };
}

function isSameStory(candidate: string, recentTitles: string[]): boolean {
  const a = subjectWords(candidate);
  return recentTitles.some((title) => {
    const b = subjectWords(title);
    return [...a].filter((word) => b.has(word)).length >= 2;
  });
}

function isCovered(topic: string, coverage: ExistingCoverage): boolean {
  const tokens = new Set(tokenizeAwarenessText(topic));
  return coverage.titles.some(
    (existing) => jaccardTokenSimilarity(tokens, existing) >= DUPLICATE_SIMILARITY,
  );
}

async function pickTopic(
  service: ServiceSupabase,
  contentType: AgentContentType,
  exclude: string[] = [],
  options: { skipKev?: boolean } = {},
): Promise<string | null> {
  const coverage = await loadExistingCoverage(service, contentType);
  const excluded = new Set(exclude.map((topic) => topic.trim().toLowerCase()));
  const usable = (topic: string) =>
    !excluded.has(topic.trim().toLowerCase()) && !isCovered(topic, coverage);

  if (contentType === "article") {
    // 1. Fresh news: a story published in the last 48 hours that we haven't covered.
    const stories = await findFreshNewsStories(2).catch(() => []);
    const recent = await loadRecentArticleSubjects(service);
    for (const story of stories) {
      if (!usable(story.title) || excluded.has(encodeNewsTopic(story.title, story.url).toLowerCase())) continue;
      const cves = `${story.title} ${story.snippet}`.match(/CVE-\d{4}-\d{4,7}/gi) ?? [];
      if (cves.some((cve) => coverage.text.includes(cve.toUpperCase()) || recent.cves.has(cve.toUpperCase()))) continue;
      // The same story reported by a different outlet (e.g. two IIS zero-day headlines).
      if (isSameStory(story.title, recent.titles)) continue;
      return encodeNewsTopic(story.title, story.url);
    }

    // 2. A vulnerability CISA added to its exploited list in the last 7 days.
    if (!options.skipKev) {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      const kev = await listRecentKevEntries(40);
      for (const entry of kev ?? []) {
        if (entry.dateAdded < weekAgo || coverage.text.includes(entry.cveId)) continue;
        const product = [entry.vendorProject, entry.product].filter(Boolean).join(" ");
        const topic = `${entry.cveId}: ${entry.vulnerabilityName || `${product} vulnerability`} actively exploited (${product}) — impact, affected versions and mitigation`;
        if (usable(topic)) {
          return topic.slice(0, 480);
        }
      }
    }

    // 3. Last resort only (no news found at all): an evergreen explainer.
    return ARTICLE_FALLBACK_TOPICS.find(usable) ?? null;
  }

  const list = contentType === "tutorial" ? TUTORIAL_TOPICS : LAB_TOPICS;
  return list.find(usable) ?? null;
}

/** Topic for an admin test run, chosen the same way as the daily run. */
export async function pickTestRunTopic(
  service: ServiceSupabase,
  contentType: AgentContentType,
): Promise<string | null> {
  return pickTopic(service, contentType);
}

/** New topic for an admin retry; articles use well-covered evergreen topics. */
export async function pickRetryTopic(
  service: ServiceSupabase,
  contentType: AgentContentType,
  tried: string[],
): Promise<string | null> {
  return pickTopic(service, contentType, tried);
}

/* -------------------------------------------------------------------------- */
/* Automatic retry                                                            */
/* -------------------------------------------------------------------------- */

const AUTO_RETRY_MARKER = "Auto-retry v2";
const MAX_AUTO_RETRIES = 1;

/**
 * Gives every held-back piece of the day one automatic second chance:
 * drafts restart from cleanup -> review -> ... -> publish, and jobs without
 * a draft restart research on a new topic. No admin click needed.
 */
async function autoRetryHeldBackJobs(service: ServiceSupabase, date: string): Promise<number> {
  const { data } = await service
    .from(JOBS_TABLE)
    .select("*")
    .eq("run_date", date)
    .in("status", ["needs_review", "failed"]);

  let requeued = 0;
  for (const row of data ?? []) {
    const log: AutoPublishLogEntry[] = Array.isArray(row.log) ? row.log : [];
    const previousRetries = log.filter((entry) => entry.message?.startsWith(AUTO_RETRY_MARKER)).length;
    if (previousRetries >= MAX_AUTO_RETRIES) {
      continue;
    }
    // A test run that passed has nothing left to retry.
    if (row.dry_run === true && String(row.last_error ?? "").startsWith("TEST RUN PASSED")) {
      continue;
    }

    const draftWritten = log.some(
      (entry) => entry.step === "generate" && entry.ok && /Draft written/i.test(entry.message ?? ""),
    );
    const hasDraft = Boolean(row.agent_run_id) && row.status === "needs_review" && draftWritten;
    const tried: string[] = Array.isArray(row.tried_topics) ? row.tried_topics : [];
    const newTopic = hasDraft ? null : await pickRetryTopic(service, row.content_type, tried);
    if (!hasDraft && !newTopic) {
      continue;
    }

    const entry: AutoPublishLogEntry = {
      at: new Date().toISOString(),
      step: row.step,
      ok: true,
      message: `${AUTO_RETRY_MARKER}: ${hasDraft ? "re-checking the existing draft" : `new topic "${newTopic}"`}.`,
    };

    const { error } = await service
      .from(JOBS_TABLE)
      .update(
        hasDraft
          ? {
              status: "pending",
              // The auto-publisher resumes a written draft at the fact-check.
              step: "review",
              attempts: 0,
              revision_attempts: 0,
              locked_until: null,
              last_error: entry.message,
              log: [...log, entry].slice(-60),
            }
          : {
              status: "pending",
              step: "research",
              topic: newTopic,
              tried_topics: [...tried, newTopic],
              attempts: 0,
              revision_attempts: 0,
              research_improvements: 0,
              topic_swaps: 0,
              agent_run_id: null,
              locked_until: null,
              last_error: entry.message,
              log: [...log, entry].slice(-60),
            },
      )
      .eq("id", row.id)
      .in("status", ["needs_review", "failed"]);

    if (!error) {
      requeued += 1;
    }
  }
  return requeued;
}

/* -------------------------------------------------------------------------- */
/* Job bookkeeping                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Queues each breaking-news topic once (as an extra article outside the daily
 * three). The "already queued" check reads the jobs in code, not with a JSON
 * filter, so it can't silently fail and queue the story again.
 */
async function queueBreakingNews(service: ServiceSupabase, date: string): Promise<void> {
  // Cancel stray copies of retired breaking stories and unpublish duplicates.
  for (const topic of RETIRED_BREAKING_TOPICS) {
    await service
      .from(JOBS_TABLE)
      .update({ status: "failed", step: "done", last_error: "Cancelled: duplicate breaking-news copy.", locked_until: null })
      .eq("topic", topic)
      .in("status", ["pending", "running"]);
  }
  await unpublishDuplicateArticles(service, "woolworths-shuts-down-online-shopping-second-cyber-attack");

  if (BREAKING_NEWS_TOPICS.length === 0) return;
  const { data: recent, error } = await service
    .from(JOBS_TABLE)
    .select("topic, tried_topics")
    .eq("dry_run", true)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) return; // never queue when we can't confirm it isn't queued already
  const seen = new Set<string>();
  for (const row of recent ?? []) {
    seen.add(String(row.topic));
    for (const tried of Array.isArray(row.tried_topics) ? row.tried_topics : []) seen.add(String(tried));
  }
  for (const topic of BREAKING_NEWS_TOPICS) {
    if (seen.has(topic)) continue;
    await service.from(JOBS_TABLE).insert({
      run_date: date,
      content_type: "article",
      topic,
      tried_topics: [topic],
      step: "research",
      status: "pending",
      dry_run: true,
      last_error: "Breaking news queued.",
      log: [],
    });
  }
}

/** Keeps the first published copy of a slug and moves "-2", "-3"… copies back to draft. */
async function unpublishDuplicateArticles(service: ServiceSupabase, baseSlug: string): Promise<void> {
  const { data } = await service
    .from("articles")
    .select("id, slug, status")
    .like("slug", `${baseSlug}-%`)
    .eq("status", "published");
  const copies = (data ?? []).filter((row) => new RegExp(`^${baseSlug}-\\d+$`).test(String(row.slug)));
  if (copies.length === 0) return;
  await service
    .from("articles")
    .update({ status: "draft" })
    .in("id", copies.map((row) => row.id));
  revalidatePath("/");
  revalidatePath("/news");
  for (const row of copies) revalidatePath(`/articles/${row.slug}`);
}

async function ensureJobsForDate(
  service: ServiceSupabase,
  date: string,
): Promise<string[]> {
  const { data: existing, error } = await service
    .from(JOBS_TABLE)
    .select("*")
    .eq("run_date", date);

  if (error) {
    throw new Error(`Unable to read ${JOBS_TABLE}: ${error.message}`);
  }

  const present = new Set(
    (existing ?? [])
      .filter((row) => row.dry_run !== true)
      .map((row) => row.content_type as string),
  );
  const created: string[] = [];

  for (const contentType of AUTO_PUBLISH_CONTENT_TYPES) {
    if (present.has(contentType)) {
      continue;
    }

    const topic = await pickTopic(service, contentType);
    const insert = {
      run_date: date,
      content_type: contentType,
      topic: topic ?? "No unused topic available",
      step: topic ? "research" : "done",
      status: topic ? "pending" : "failed",
      tried_topics: topic ? [topic] : [],
      last_error: topic ? null : "Every curated topic is already covered. Add more topics in lib/auto-publish/topics.ts.",
      log: [],
    };

    const { error: insertError } = await service.from(JOBS_TABLE).insert(insert);
    // A unique violation means a concurrent tick already created it.
    if (!insertError) {
      created.push(`${contentType}: ${insert.topic}`);
    }
  }

  return created;
}

function previousSydneyDate(date: string): string {
  const day = new Date(`${date}T12:00:00Z`);
  day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}

async function claimNextJob(
  service: ServiceSupabase,
  date: string,
): Promise<AutoPublishJob | null> {
  const nowIso = new Date().toISOString();
  const { data: candidates } = await service
    .from(JOBS_TABLE)
    .select("id, attempts, step")
    // Today's jobs, plus any from yesterday that were still unfinished at midnight.
    .in("run_date", [date, previousSydneyDate(date)])
    .in("status", ["pending", "running"])
    .or(`locked_until.is.null,locked_until.lt."${nowIso}"`)
    .order("updated_at", { ascending: true })
    .limit(3);

  for (const candidate of candidates ?? []) {
    const lockUntil = new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString();
    const { data: claimed } = await service
      .from(JOBS_TABLE)
      .update({
        locked_until: lockUntil,
        status: "running",
        // Counted before the step runs so a run killed by the 300s limit still counts.
        attempts: (candidate.attempts ?? 0) + 1,
      })
      .eq("id", candidate.id)
      .or(`locked_until.is.null,locked_until.lt."${nowIso}"`)
      .select("*")
      .maybeSingle();

    if (claimed) {
      return {
        ...claimed,
        tried_topics: Array.isArray(claimed.tried_topics) ? claimed.tried_topics : [],
        log: Array.isArray(claimed.log) ? claimed.log : [],
      } as AutoPublishJob;
    }
  }

  return null;
}

async function saveJob(
  service: ServiceSupabase,
  job: AutoPublishJob,
  result: StepResult,
  fromStep: AutoPublishStep,
): Promise<void> {
  const entry: AutoPublishLogEntry = {
    at: new Date().toISOString(),
    step: fromStep,
    ok: !result.retry && result.status !== "failed",
    message: trimMessage(result.message),
  };

  // A free-tier rate limit is not the step's fault: wait and try again
  // without using up one of the step's attempts.
  const rateLimited =
    Boolean(result.retry) && /\b429\b|exceeded your current quota|rate limit|RESOURCE_EXHAUSTED/i.test(result.message);
  const attempts = result.retry ? (rateLimited ? Math.max(0, job.attempts - 1) : job.attempts) : 0;
  let next = result.next;
  let status: AutoPublishStatus = result.status ?? (next === "done" ? "needs_review" : "running");
  let lastError: string | null = result.retry || status === "failed" || status === "needs_review"
    ? entry.message
    : null;

  if (result.retry && attempts >= MAX_STEP_ATTEMPTS) {
    next = "done";
    status = job.agent_run_id && fromStep !== "research" ? "needs_review" : "failed";
    lastError = `Gave up at "${fromStep}" after ${attempts} attempts: ${entry.message}`;
  }

  await service
    .from(JOBS_TABLE)
    .update({
      ...result.patch,
      step: next,
      status,
      attempts,
      last_error: lastError,
      locked_until: rateLimited
        ? new Date(Date.now() + RATE_LIMIT_WAIT_MINUTES * 60_000).toISOString()
        : null,
      log: [...job.log, entry].slice(-60),
    })
    .eq("id", job.id);
}

/** Fallback category when the agent has no confident recommendation. */
/**
 * A fresh pass (first cleanup, or a retry that restarts from cleanup) gets a
 * fresh automatic-revision budget, so earlier attempts on the run do not
 * block the new pass.
 */
async function resetRunRevisionBudget(service: ServiceSupabase, runId: string): Promise<void> {
  const { data } = await service
    .from("agent_runs")
    .select("generation_metadata")
    .eq("id", runId)
    .maybeSingle();
  const metadata = data?.generation_metadata;
  if (!metadata || typeof metadata !== "object" || !("phase5AutomaticRevision" in metadata)) {
    return;
  }
  const next = { ...(metadata as Record<string, unknown>) };
  delete next.phase5AutomaticRevision;
  await service.from("agent_runs").update({ generation_metadata: next }).eq("id", runId);
}

async function assignFallbackArticleCategory(
  service: ServiceSupabase,
  agentRunId: string,
  topic: string,
): Promise<string | null> {
  const { data: article } = await service
    .from("articles")
    .select("id, title, category_id, status")
    .eq("agent_run_id", agentRunId)
    .maybeSingle();
  if (!article || article.category_id || article.status !== "draft") {
    return null;
  }

  const { data: categories } = await service.from("categories").select("id, name, slug");
  if (!categories || categories.length === 0) {
    return null;
  }

  const text = `${topic} ${article.title ?? ""}`.toLowerCase();
  const preferred = /cve-|vulnerab|exploit|patch|\bkev\b|zero-day|rce\b/.test(text)
    ? ["vulnerabilities", "vulnerability"]
    : /forensic|dfir|incident response|memory|disk imag/.test(text)
      ? ["forensics", "digital-forensics"]
      : /\bai\b|llm|prompt injection|deepfake|machine learning|artificial intelligence/.test(text)
        ? ["ai-security"]
        : /ransomware/.test(text)
          ? ["ransomware", "threat-intelligence"]
          : /phish|mfa|passkey|credential|identity|account takeover/.test(text)
            ? ["phishing", "threat-intelligence"]
            : ["threat-intelligence", "cybersecurity-news", "news"];

  const match =
    categories.find((category) => preferred.includes(String(category.slug))) ??
    categories.find((category) => String(category.slug) === "threat-intelligence") ??
    categories[0];

  const { error } = await service
    .from("articles")
    .update({ category_id: match.id })
    .eq("id", article.id)
    .is("category_id", null);
  return error ? null : String(match.name ?? match.slug);
}

/* -------------------------------------------------------------------------- */
/* Step execution                                                             */
/* -------------------------------------------------------------------------- */

async function swapTopicOrStop(
  service: ServiceSupabase,
  job: AutoPublishJob,
  reason: string,
): Promise<StepResult> {
  if (job.topic_swaps >= MAX_TOPIC_SWAPS) {
    return { next: "done", status: "failed", message: `${reason} No more topic swaps left.` };
  }

  // Brand-new CVEs often have too few public sources yet, so swap articles to
  // well-covered evergreen topics.
  const replacement = await pickTopic(service, job.content_type, job.tried_topics, {
    skipKev: job.content_type === "article",
  });
  if (!replacement) {
    return { next: "done", status: "failed", message: `${reason} No replacement topic available.` };
  }

  return {
    next: "research",
    message: `${reason} Switching topic to: ${replacement}`,
    patch: {
      topic: replacement,
      topic_swaps: job.topic_swaps + 1,
      tried_topics: [...job.tried_topics, replacement],
      agent_run_id: null,
      research_improvements: 0,
      revision_attempts: 0,
    },
  };
}

/** Auto-publisher v2: research -> write -> self-fixing fact-check -> image -> publish. */
async function runStepV2(service: ServiceSupabase, job: AutoPublishJob): Promise<StepResult> {
  const outcome = await runSimpleStep(service, job);
  if (outcome.swapTopic) {
    return swapTopicOrStop(service, job, outcome.message);
  }
  return {
    next: outcome.next as AutoPublishStep,
    status: outcome.status,
    message: outcome.message,
    retry: outcome.retry,
    patch: outcome.patch,
  };
}

/** Legacy HCX Agent pipeline (kept for reference; no longer scheduled). */
export async function runLegacyStep(
  service: ServiceSupabase,
  job: AutoPublishJob,
  adminUserId: string,
): Promise<StepResult> {
  const supabase = asAgentClient(service);
  const runId = job.agent_run_id ?? "";

  if (job.step !== "research" && !runId) {
    return { next: "research", message: "Missing agent run; restarting research." };
  }

  switch (job.step) {
    case "research": {
      const outcome = await runAgentResearch({
        supabase,
        contentType: job.content_type,
        topic: job.topic,
      });
      if (!outcome.ok) {
        if (/duplicate/i.test(outcome.error)) {
          return swapTopicOrStop(service, job, outcome.error);
        }
        return { next: "research", retry: true, message: outcome.error };
      }
      return {
        next: outcome.result.canGenerateDraft ? "generate" : "improve_research",
        message: outcome.result.canGenerateDraft
          ? "Research complete."
          : "Research needs more evidence.",
        patch: { agent_run_id: outcome.result.agentRunId },
      };
    }

    case "improve_research": {
      if (job.research_improvements >= MAX_RESEARCH_IMPROVEMENTS) {
        return swapTopicOrStop(service, job, "Not enough reliable sources for this topic.");
      }
      const outcome = await runAgentResearchImprovement({ supabase, agentRunId: runId });
      const improvements = job.research_improvements + 1;
      if (!outcome.ok) {
        return {
          next: "improve_research",
          message: outcome.error,
          patch: { research_improvements: improvements },
        };
      }
      return {
        next: outcome.result.canGenerateDraft ? "generate" : "improve_research",
        message: outcome.result.canGenerateDraft
          ? "Research improved and sufficient."
          : "Research still insufficient.",
        patch: { research_improvements: improvements },
      };
    }

    case "generate": {
      const outcome = await runAgentGeneration({ supabase, agentRunId: runId });
      if (!outcome.ok) {
        return { next: "generate", retry: true, message: outcome.error };
      }
      return {
        next: job.content_type === "article" ? "categorize" : "cleanup",
        message: "Draft written.",
      };
    }

    case "categorize": {
      const outcome = await applyRecommendedArticleCategoryToDraft({ supabase, agentRunId: runId });
      if (outcome.ok) {
        return { next: "cleanup", message: `Category set: ${outcome.categoryName}` };
      }
      const fallback = await assignFallbackArticleCategory(service, runId, job.topic);
      return {
        next: "cleanup",
        message: fallback
          ? `Category set by topic: ${fallback} (${outcome.error})`
          : `Category skipped: ${outcome.error}`,
      };
    }

    case "review": {
      const outcome = await runAgentReview({ supabase, agentRunId: runId, adminUserId });
      if (!outcome.ok) {
        return { next: "review", retry: true, message: outcome.error };
      }
      const reviewStatus = outcome.result.review.status;
      const canRevise = job.revision_attempts < MAX_REVISIONS;
      // Show what the fact-checker objected to, so failures are diagnosable
      // straight from the admin step log.
      const problems = outcome.result.review.findings
        .filter((finding) => finding.status === "unsupported" || finding.status === "conflicting")
        .sort((left, right) =>
          (left.severity === "critical" || left.severity === "major" ? 0 : 1) -
          (right.severity === "critical" || right.severity === "major" ? 0 : 1),
        )
        .slice(0, 3)
        .map(
          (finding) =>
            `[${finding.severity} ${finding.status} ${finding.claimType}] "${finding.claimText.slice(0, 140)}": ${finding.explanation.slice(0, 160)}`,
        );
      return {
        next: reviewStatus === "pass" || !canRevise ? "accept" : "revise",
        message: `Review ${reviewStatus}, quality ${outcome.result.review.qualityScore}.${
          problems.length > 0 ? ` Issues: ${problems.join(" | ")}` : ""
        }`,
      };
    }

    case "cleanup": {
      if (job.revision_attempts === 0) {
        await resetRunRevisionBudget(service, runId);
      }
      const outcome = await runDeterministicAgentDraftCleanup({ supabase, agentRunId: runId, adminUserId });
      return {
        next: "review",
        message: outcome.ok
          ? `Cleanup applied (${outcome.changeSummary.length} changes).`
          : `Cleanup not needed: ${outcome.error}`,
      };
    }

    case "revise": {
      if (job.revision_attempts >= MAX_REVISIONS) {
        return { next: "accept", message: "Revision limit reached." };
      }
      const outcome = await runPhase5AutomaticSafeRevision({ supabase, agentRunId: runId, adminUserId });
      if (!outcome.ok) {
        // A failed revision may still have edited the draft before its own
        // re-check failed, so always re-review instead of moving on with a
        // stale review. Counted against the revision budget to stay bounded.
        return {
          next: "review",
          message: `Revision step reported: ${outcome.error} Re-reviewing the current draft.`,
          patch: { revision_attempts: job.revision_attempts + 1 },
        };
      }
      return {
        next: "cleanup",
        message: `Revised (${outcome.changeSummary.length} changes); re-reviewing.`,
        patch: { revision_attempts: job.revision_attempts + 1 },
      };
    }

    case "accept": {
      const outcome = await acceptAgentReviewFindings({ supabase, agentRunId: runId, adminUserId });
      return {
        next: "image",
        message: outcome.ok ? "Review findings accepted automatically." : `Acceptance skipped: ${outcome.error}`,
      };
    }

    case "image": {
      const outcome = await runAgentFeaturedImageGeneration({
        supabase,
        agentRunId: runId,
        adminUserId,
        forceRegenerate: false,
      });
      if (!outcome.ok) {
        if (job.attempts >= MAX_STEP_ATTEMPTS) {
          return { next: "readiness", message: `Image failed, continuing: ${outcome.error}` };
        }
        return { next: "image", retry: true, message: outcome.error };
      }
      return { next: "readiness", message: "Featured image ready." };
    }

    case "readiness": {
      const outcome = await runAgentReadinessEvaluation({ supabase, agentRunId: runId });
      if (!outcome.ok) {
        return { next: "readiness", retry: true, message: outcome.error };
      }
      if (
        job.content_type === "article" &&
        outcome.result.warningIssues.some((issue) => issue.code === "CMS_CATEGORY_MISSING")
      ) {
        const applied = await applyRecommendedArticleCategoryToDraft({ supabase, agentRunId: runId });
        const categoryName = applied.ok
          ? applied.categoryName
          : await assignFallbackArticleCategory(service, runId, job.topic);
        if (categoryName && job.attempts < MAX_STEP_ATTEMPTS) {
          return {
            next: "readiness",
            message: `Category was missing; set to ${categoryName}. Re-checking readiness.`,
          };
        }
      }

      if (outcome.result.status === "NEEDS_REVIEW" && job.revision_attempts <= MAX_REVISIONS) {
        // Warnings only. Two are fixable automatically: a review that is older
        // than the final text, and findings that still need acceptance.
        const codes = new Set(outcome.result.warningIssues.map((issue) => issue.code));
        const fixable = ["REVIEW_STALE", "PHASE5_NEEDS_REVIEW"];
        const onlyFixable = [...codes].every((code) => fixable.includes(code));
        if (onlyFixable && codes.size > 0) {
          return {
            next: codes.has("REVIEW_STALE") ? "review" : "accept",
            message: `Readiness warnings (${[...codes].join(", ")}); refreshing review/acceptance.`,
            patch: { revision_attempts: MAX_REVISIONS + 1 },
          };
        }
      }

      if (outcome.result.status !== "READY_TO_PUBLISH") {
        const issues = [...outcome.result.blockingIssues, ...outcome.result.warningIssues]
          .map((issue) => issue.message)
          .slice(0, 6)
          .join(" | ");
        return {
          next: "done",
          status: "needs_review",
          message: `Not published (${outcome.result.status}, score ${outcome.result.readinessScore}). ${issues}`,
        };
      }
      return { next: "publish", message: `Ready to publish (score ${outcome.result.readinessScore}).` };
    }

    case "publish": {
      if (job.dry_run) {
        return {
          next: "done",
          status: "needs_review",
          message:
            "TEST RUN PASSED: the draft cleared every check and is ready to publish. Not published because this was a test.",
        };
      }
      const outcome = await runAgentContentPublication({ supabase, agentRunId: runId });
      if (!outcome.result.success) {
        return { next: "publish", retry: true, message: outcome.result.message };
      }
      return {
        next: "done",
        status: "published",
        message: `Published: ${outcome.result.publicUrl ?? outcome.result.slug ?? "ok"}`,
        patch: { published_url: outcome.result.publicUrl },
      };
    }

    case "done":
      return { next: "done", message: "Already finished." };
  }
}

/* -------------------------------------------------------------------------- */
/* Public entry point                                                         */
/* -------------------------------------------------------------------------- */

export async function runAutoPublishTick(): Promise<AutoPublishTickSummary> {
  const date = sydneyDate();
  const summary: AutoPublishTickSummary = {
    ok: true,
    date,
    createdJobs: [],
    processed: [],
    remaining: 0,
  };

  if (process.env.AUTO_PUBLISH_ENABLED?.trim() !== "true") {
    return { ...summary, ok: false, error: "AUTO_PUBLISH_ENABLED is not set to true." };
  }
  if (!hasServiceRoleEnv()) {
    return { ...summary, ok: false, error: "SUPABASE_SERVICE_ROLE_KEY is not configured." };
  }
  if (!textProvider() || !imageProviderName() || !hasTavilyApiKey()) {
    return {
      ...summary,
      ok: false,
      error: "Configure TAVILY_API_KEY, a text provider (GEMINI_API_KEY or OPENAI_API_KEY) and an image provider (CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_AI_TOKEN or OPENAI_API_KEY).",
    };
  }

  const service = createServiceServerClient();
  const adminUserId = await resolveAdminUserId(service);
  if (!adminUserId) {
    return {
      ...summary,
      ok: false,
      error: "No admin user with app_metadata.role = hcx_admin was found.",
    };
  }

  try {
    summary.createdJobs = await ensureJobsForDate(service, date);
    await queueBreakingNews(service, date);
    await autoRetryHeldBackJobs(service, date);
  } catch (error) {
    return { ...summary, ok: false, error: error instanceof Error ? error.message : String(error) };
  }

  const startedAt = Date.now();
  while (Date.now() - startedAt < TICK_BUDGET_MS) {
    const jobs: AutoPublishJob[] = [];
    const parallel = textProvider() === "gemini" ? GEMINI_PARALLEL_JOBS : PARALLEL_JOBS;
    for (let index = 0; index < parallel; index += 1) {
      const job = await claimNextJob(service, date);
      if (!job) {
        break;
      }
      jobs.push(job);
    }
    if (jobs.length === 0) {
      break;
    }

    await Promise.all(
      jobs.map(async (job) => {
        const fromStep = job.step;
        let result: StepResult;

        if (job.attempts > MAX_STEP_ATTEMPTS) {
          // Earlier runs of this step never reported back: they were cut off
          // by the hosting time limit. Stop instead of retrying forever.
          result = {
            next: "done",
            status: job.agent_run_id && fromStep !== "research" ? "needs_review" : "failed",
            message: `Step "${fromStep}" did not finish within the 5-minute hosting limit after ${MAX_STEP_ATTEMPTS} tries.`,
          };
        } else {
          try {
            result = await runStepV2(service, job);
          } catch (error) {
            result = {
              next: fromStep,
              retry: true,
              message: error instanceof Error ? error.message : String(error),
            };
          }
        }

        await saveJob(service, job, result, fromStep);
        summary.processed.push({
          jobId: job.id,
          contentType: job.content_type,
          step: fromStep,
          message: trimMessage(result.message),
        });
      }),
    );
  }

  const { count } = await service
    .from(JOBS_TABLE)
    .select("id", { count: "exact", head: true })
    .eq("run_date", date)
    .in("status", ["pending", "running"]);
  summary.remaining = count ?? 0;

  return summary;
}
