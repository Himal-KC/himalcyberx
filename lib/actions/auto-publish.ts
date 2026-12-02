"use server";

import { revalidatePath } from "next/cache";
import { pickRetryTopic } from "@/lib/auto-publish/runner";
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
    .select("id, status, agent_run_id, content_type, tried_topics")
    .eq("id", jobId)
    .maybeSingle();

  if (error || !job) {
    return { ok: false, message: "Job not found." };
  }
  if (job.status === "published") {
    return { ok: false, message: "This piece is already published." };
  }

  const restartFromDraft = Boolean(job.agent_run_id) && job.status === "needs_review";
  const tried: string[] = Array.isArray(job.tried_topics) ? job.tried_topics : [];
  const newTopic = restartFromDraft
    ? null
    : await pickRetryTopic(service, job.content_type, tried);

  if (!restartFromDraft && !newTopic) {
    return { ok: false, message: "No unused topic is left. Add topics in lib/auto-publish/topics.ts." };
  }
  const { error: updateError } = await service
    .from("auto_publish_jobs")
    .update(
      restartFromDraft
        ? {
            status: "pending",
            step: "cleanup",
            attempts: 0,
            revision_attempts: 0,
            locked_until: null,
            last_error: "Retry requested from admin.",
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
      ? "Queued: the draft will be cleaned, re-reviewed and published if it passes."
      : "Queued: a new topic will be researched.",
  };
}
