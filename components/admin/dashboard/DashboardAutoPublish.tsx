import Link from "next/link";
import { splitNewsTopic } from "@/lib/auto-publish/news-topic";
import { createClient } from "@/lib/supabase/server";
import { AutoPublishTestRunButtons } from "@/components/admin/dashboard/AutoPublishTestRunButtons";
import { AutoPublishRetryButton } from "@/components/admin/dashboard/AutoPublishRetryButton";
import { focusRing } from "@/lib/page-data";

interface AutoPublishJobRow {
  id: string;
  run_date: string;
  content_type: "article" | "tutorial" | "lab";
  topic: string;
  step: string;
  status: "pending" | "running" | "published" | "needs_review" | "failed";
  last_error: string | null;
  published_url: string | null;
  agent_run_id: string | null;
  log: Array<{ at: string; step: string; ok: boolean; message: string }> | null;
  dry_run?: boolean | null;
}

const typeLabel: Record<AutoPublishJobRow["content_type"], string> = {
  article: "News article",
  tutorial: "Tutorial",
  lab: "Cyber lab",
};

const statusStyle: Record<AutoPublishJobRow["status"], { label: string; className: string }> = {
  pending: { label: "Queued", className: "border-hcx-border text-hcx-text-secondary" },
  running: { label: "In progress", className: "border-hcx-cyan/40 bg-hcx-cyan/10 text-hcx-cyan" },
  published: { label: "Published", className: "border-hcx-green/40 bg-hcx-green/10 text-hcx-green" },
  needs_review: { label: "Needs review", className: "border-hcx-orange/40 bg-hcx-orange/10 text-hcx-orange" },
  failed: { label: "Failed", className: "border-hcx-red/40 bg-hcx-red/10 text-hcx-red" },
};

async function loadRecentJobs(): Promise<{ jobs: AutoPublishJobRow[]; unavailable: boolean }> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("auto_publish_jobs")
      .select("*")
      .order("run_date", { ascending: false })
      .order("content_type", { ascending: true })
      .limit(12);

    if (error) {
      return { jobs: [], unavailable: true };
    }
    return { jobs: (data ?? []) as AutoPublishJobRow[], unavailable: false };
  } catch {
    return { jobs: [], unavailable: true };
  }
}

export async function DashboardAutoPublish() {
  const { jobs, unavailable } = await loadRecentJobs();

  return (
    <section id="auto-publisher" className="hcx-panel scroll-mt-24 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="hcx-eyebrow">Auto-publisher</p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight text-hcx-text">
            Daily content: 1 article, 1 tutorial, 1 cyber lab
          </h2>
        </div>
        <p className="font-tech text-[11px] text-hcx-text-secondary/70">Runs every 5 min · Sydney time</p>
      </div>

      {unavailable ? (
        <p className="mt-5 rounded-lg border border-hcx-orange/30 bg-hcx-orange/[0.06] p-4 text-sm text-hcx-text-secondary">
          Auto-publisher is not set up yet. Run <code className="font-tech text-hcx-text">supabase/auto-publish-migration.sql</code> in the Supabase SQL Editor and set <code className="font-tech text-hcx-text">AUTO_PUBLISH_ENABLED=true</code> in Vercel.
        </p>
      ) : jobs.length === 0 ? (
        <p className="mt-5 text-sm text-hcx-text-secondary">
          No jobs yet. Today&apos;s topics are picked on the first scheduled run.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-hcx-border">
          {jobs.map((job) => {
            const style = statusStyle[job.status] ?? statusStyle.pending;
            return (
              <li key={job.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-tech text-[10px] uppercase tracking-[0.14em] text-hcx-text-secondary/70">
                    {job.dry_run ? <span className="mr-1 rounded bg-hcx-cyan/15 px-1.5 py-0.5 text-hcx-cyan">TEST</span> : null}
                    {job.run_date} · {typeLabel[job.content_type]}
                    {job.status === "running" ? ` · step: ${job.step.replace("_", " ")}` : ""}
                  </p>
                  <p className="mt-1 text-sm font-medium text-hcx-text">{splitNewsTopic(job.topic).headline}</p>
                  {job.last_error && job.status !== "published" ? (
                    <p className="mt-1 line-clamp-3 text-xs text-hcx-text-secondary">{job.last_error}</p>
                  ) : null}
                  {job.log && job.log.length > 0 ? (
                    <details className="mt-2">
                      <summary className={`cursor-pointer text-[11px] text-hcx-text-secondary/80 hover:text-hcx-text ${focusRing}`}>
                        Step log ({job.log.length})
                      </summary>
                      <ol className="mt-2 space-y-1 border-l border-hcx-border pl-3">
                        {job.log.slice(-15).map((entry, index) => (
                          <li key={`${entry.at}-${index}`} className="text-[11px] leading-relaxed text-hcx-text-secondary">
                            <span className={entry.ok ? "text-hcx-green" : "text-hcx-orange"}>
                              {entry.ok ? "✓" : "!"}
                            </span>{" "}
                            <span className="font-tech text-hcx-text/80">{entry.step}</span>{" "}
                            {entry.message}
                          </li>
                        ))}
                      </ol>
                    </details>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {job.published_url ? (
                    <Link
                      href={job.published_url}
                      target="_blank"
                      className={`text-xs font-medium text-hcx-cyan hover:underline ${focusRing}`}
                    >
                      View ↗
                    </Link>
                  ) : job.agent_run_id && job.status !== "running" ? (
                    <Link
                      href={`/admin/agent?run=${job.agent_run_id}`}
                      className={`text-xs font-medium text-hcx-cyan hover:underline ${focusRing}`}
                    >
                      Open in agent
                    </Link>
                  ) : null}
                  {job.status === "needs_review" || job.status === "failed" ? (
                    <AutoPublishRetryButton jobId={job.id} />
                  ) : null}
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${style.className}`}>
                    {style.label}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {!unavailable ? <AutoPublishTestRunButtons /> : null}
    </section>
  );
}
