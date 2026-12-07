"use server";

import { revalidatePath } from "next/cache";
import { pickRetryTopic, pickTestRunTopic, sydneyDate } from "@/lib/auto-publish/runner";
import { requireAdminAuth } from "@/lib/supabase/auth";
import { createServiceServerClient, hasServiceRoleEnv } from "@/lib/supabase/service-server";

export interface RetryAutoPublishState {
  ok: boolean;
  message: string;
}

/**
 * Puts a finished auto-publish job back in the queue.
 * - Jobs with a draft restart from cleanup -> review -> ... -> publish.
 * - Jobs without a draft (e.g. no sources) restart research with a new topic.
 */
export async function retryAutoPublishJob(jobId: string): Promise<RetryAutoPublishState> {
  await requireAdminAuth();

  if (!hasServiceRoleEnv()) {
    return { ok: false, message: "SUPABASE_SERVICE_ROLE_KEY is not configured." };
  }

  const service = createServiceServerClient();
  const { data: job, error } = await service
    .from("auto_publish_jobs")
    .select("id, status, agent_run_id, content_type, topic, tried_topics, log, last_error")
    .eq("id", jobId)
    .maybeSingle();

  if (error || !job) {
    return { ok: false, message: "Job not found." };
  }
  if (job.status === "published") {
    return { ok: false, message: "This piece is already published." };
  }

  const draftWritten = Array.isArray(job.log)
    ? job.log.some(
        (entry: { step?: string; ok?: boolean; message?: string }) =>
          entry.step === "generate" && entry.ok && /Draft written/i.test(entry.message ?? ""),
      )
    : false;
  const restartFromDraft =
    Boolean(job.agent_run_id) && job.status === "needs_review" && draftWritten;
  const tried: string[] = Array.isArray(job.tried_topics) ? job.tried_topics : [];
  // A job that failed because the AI provider was down (no credit, quota,
  // bad key) never got a fair try, so it keeps the same topic. Otherwise a
  // fresh topic is picked, falling back to the same topic when none is left.
  const providerFailure =
    /\b(429|401|403)\b|no credits|quota|api key|rate limit|provider/i.test(String(job.last_error ?? ""));
  const sameTopic = typeof job.topic === "string" && job.topic.trim() ? job.topic : null;
  const newTopic = restartFromDraft
    ? null
    : providerFailure && sameTopic
      ? sameTopic
      : ((await pickRetryTopic(service, job.content_type, tried)) ?? sameTopic);

  if (!restartFromDraft && !newTopic) {
    return { ok: false, message: "No unused topic is left. Add topics in lib/auto-publish/topics.ts." };
  }
  const { error: updateError } = await service
    .from("auto_publish_jobs")
    .update(
      restartFromDraft
        ? {
            status: "pending",
            // The auto-publisher (v2) picks up a written draft at the fact-check.
            step: "review",
            attempts: 0,
            revision_attempts: 0,
            locked_until: null,
            last_error: "Retry requested from admin.",
          }
        : {
            status: "pending",
            step: "research",
            topic: newTopic,
            tried_topics: tried.includes(newTopic as string) ? tried : [...tried, newTopic],
            attempts: 0,
            revision_attempts: 0,
            research_improvements: 0,
            topic_swaps: 0,
            agent_run_id: null,
            locked_until: null,
            last_error: "Retry requested from admin with a new topic.",
          },
    )
    .eq("id", jobId);

  if (updateError) {
    return { ok: false, message: updateError.message };
  }

  revalidatePath("/admin");
  return {
    ok: true,
    message: restartFromDraft
      ? "Queued: the draft will be fact-checked again and published if it passes."
      : "Queued: a new topic will be researched.",
  };
}

/**
 * Starts a test run: one piece goes through the full pipeline with the
 * current rules but stops before publishing, so it can be inspected safely.
 */
export async function startAutoPublishTestRun(
  contentType: "article" | "tutorial" | "lab",
): Promise<RetryAutoPublishState> {
  await requireAdminAuth();

  if (!hasServiceRoleEnv()) {
    return { ok: false, message: "SUPABASE_SERVICE_ROLE_KEY is not configured." };
  }

  const service = createServiceServerClient();
  const { data: active, error: activeError } = await service
    .from("auto_publish_jobs")
    .select("id")
    .eq("dry_run", true)
    .eq("content_type", contentType)
    .in("status", ["pending", "running"])
    .limit(1);

  if (activeError) {
    return {
      ok: false,
      message: "Test runs are not set up yet. Run supabase/auto-publish-test-run.sql in Supabase first.",
    };
  }
  if (active && active.length > 0) {
    return { ok: false, message: "A test run for this type is already in progress." };
  }

  const topic = await pickTestRunTopic(service, contentType);
  if (!topic) {
    return { ok: false, message: "No unused topic is left for this type." };
  }

  const { error } = await service.from("auto_publish_jobs").insert({
    run_date: sydneyDate(),
    content_type: contentType,
    topic,
    tried_topics: [topic],
    step: "research",
    status: "pending",
    dry_run: true,
    last_error: "Test run queued from admin.",
    log: [],
  });

  if (error) {
    return {
      ok: false,
      message: /dry_run|unique|duplicate/i.test(error.message)
        ? "Test runs are not set up yet. Run supabase/auto-publish-test-run.sql in Supabase first."
        : error.message,
    };
  }

  revalidatePath("/admin");
  return { ok: true, message: `Test run queued: "${topic}". It starts within 5 minutes.` };
}
