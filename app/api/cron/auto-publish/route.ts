import { NextResponse } from "next/server";
import { runAutoPublishTick } from "@/lib/auto-publish/runner";
import { isAuthorizedCronRequest } from "@/lib/notifications/cron-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
/** Vercel Hobby allows up to 300 seconds per function invocation. */
export const maxDuration = 300;

/**
 * Advances today's auto-publish jobs (1 article, 1 tutorial, 1 lab) by as many
 * pipeline steps as fit in one invocation. Called every few minutes by
 * Supabase pg_cron (see supabase/auto-publish-migration.sql).
 */
export async function GET(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const summary = await runAutoPublishTick();
  return NextResponse.json(summary, { status: summary.ok ? 200 : 503 });
}
