"use server";

import { revalidatePath } from "next/cache";
import { pickTestRunTopic, sydneyDate } from "@/lib/auto-publish/runner";
import { requireAdminAuth } from "@/lib/supabase/auth";
import { createServiceServerClient, hasServiceRoleEnv } from "@/lib/supabase/service-server";

export interface CommissionState {
  ok: boolean;
  message: string;
}

const TYPES = ["article", "tutorial", "lab"] as const;
type PieceType = (typeof TYPES)[number];

/**
 * Commissions one piece from the Agent Studio. It runs through the same
 * pipeline as the daily auto-publisher (research, write, fact-check, cover)
 * and then waits in the Review Desk as a draft for the editor to approve.
 */
export async function commissionPiece(_previous: CommissionState | null, formData: FormData): Promise<CommissionState> {
  await requireAdminAuth();
  if (!hasServiceRoleEnv()) return { ok: false, message: "SUPABASE_SERVICE_ROLE_KEY is not configured." };

  const rawType = String(formData.get("type") ?? "");
  if (!(TYPES as readonly string[]).includes(rawType)) return { ok: false, message: "Choose article, tutorial or lab." };
  const type = rawType as PieceType;
  const typedTopic = String(formData.get("topic") ?? "").replace(/\s+/g, " ").trim().slice(0, 300);

  const service = createServiceServerClient();
  const { data: active } = await service
    .from("auto_publish_jobs")
    .select("id")
    .eq("dry_run", true)
    .eq("content_type", type)
    .in("status", ["pending", "running"])
    .limit(1);
  if (active && active.length > 0) {
    return { ok: false, message: `A ${type} is already being written. Wait for it to finish, then start the next one.` };
  }

  const topic = typedTopic || (await pickTestRunTopic(service, type));
  if (!topic) return { ok: false, message: "No new topic is available. Type one in." };

  const { error } = await service.from("auto_publish_jobs").insert({
    run_date: sydneyDate(),
    content_type: type,
    topic,
    tried_topics: [topic],
    step: "research",
    status: "pending",
    dry_run: true,
    last_error: "Commissioned from Agent Studio.",
    log: [],
  });
  if (error) return { ok: false, message: error.message };

  revalidatePath("/admin/agent");
  return { ok: true, message: "Queued. The agent picks it up within 5 minutes and it lands in the Review Desk in about 15 to 25 minutes." };
}
