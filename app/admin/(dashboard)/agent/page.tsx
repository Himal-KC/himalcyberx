import type { Metadata } from "next";
import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";
import { AdminHero } from "@/components/admin/ui/AdminUi";
import { CommissionForm } from "@/components/admin/agent-studio/CommissionForm";
import { imageProviderName, textProvider } from "@/lib/auto-publish/ai-providers";
import { splitNewsTopic } from "@/lib/auto-publish/news-topic";
import { hasTavilyApiKey } from "@/lib/agent/research/env";
import { getResendApiKey } from "@/lib/email/client";
import { focusRing } from "@/lib/page-data";
import { requireAdminAuth } from "@/lib/supabase/auth";
import { createServiceServerClient, hasServiceRoleEnv } from "@/lib/supabase/service-server";

export const metadata: Metadata = {
  title: "Agent Studio | HCX Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const PIPELINE = [
  { step: "research", label: "Research", detail: "Fresh news, CISA KEV, NVD, EPSS, GitHub advisories, up to 12 sources" },
  { step: "generate", label: "Write", detail: "Long-form draft in the HimalCyberX house style" },
  { step: "review", label: "Fact-check", detail: "Every claim checked against the sources and fixed" },
  { step: "image", label: "Cover", detail: "Artwork plus typeset headline and verified numbers" },
  { step: "publish", label: "Review Desk", detail: "Waits as a draft for your approval" },
] as const;

const TYPE_LABEL: Record<string, string> = { article: "Article", tutorial: "Tutorial", lab: "Cyber lab" };

interface StudioJob {
  id: string;
  content_type: string;
  topic: string;
  step: string;
  status: string;
  last_error: string | null;
  updated_at: string;
  log: Array<{ step?: string; ok?: boolean; message?: string }> | null;
}

function StatusDot({ ok }: { ok: boolean }) {
  return (
    <span
      className={`h-2 w-2 rounded-full ${ok ? "bg-hcx-cyan shadow-[0_0_8px_#00ff8c]" : "bg-hcx-red"}`}
      aria-hidden="true"
    />
  );
}

export default async function AgentStudioPage() {
  noStore();
  await requireAdminAuth();

  const text = textProvider();
  const image = imageProviderName();
  const engine = [
    { name: "Writer + fact-checker", value: text === "gemini" ? "Gemini Flash → Flash-Lite" : text === "openai" ? "OpenAI" : "Not configured", ok: Boolean(text) },
    { name: "Cover artwork", value: image === "cloudflare" ? "Cloudflare FLUX.1" : image === "openai" ? "OpenAI" : "Not configured", ok: Boolean(image) },
    { name: "Research + fresh news", value: hasTavilyApiKey() ? "Tavily" : "Not configured", ok: hasTavilyApiKey() },
    { name: "Subscriber emails", value: getResendApiKey() ? "Resend" : "Not configured", ok: Boolean(getResendApiKey()) },
  ];

  let jobs: StudioJob[] = [];
  if (hasServiceRoleEnv()) {
    const { data } = await createServiceServerClient()
      .from("auto_publish_jobs")
      .select("id, content_type, topic, step, status, last_error, updated_at, log")
      .eq("dry_run", true)
      .order("updated_at", { ascending: false })
      .limit(8);
    jobs = (data ?? []) as StudioJob[];
  }

  return (
    <div className="space-y-5">
      <AdminHero
        eyebrow="Agent"
        title="Agent"
        accent="studio."
        description="Ask the agent for a one-off piece on any topic. It uses the same research, writing and fact-check pipeline as the daily auto-publisher, then leaves the draft in the Review Desk for you."
      />

      <section className="hcx-panel rounded-xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-hcx-text">Engine status</h2>
          <span className="font-tech text-[11px] text-hcx-text-secondary">free tier · runs every 5 min</span>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {engine.map((item) => (
            <li key={item.name} className="rounded-md border border-hcx-border bg-[#020604]/60 px-4 py-3">
              <p className="flex items-center gap-2 font-tech text-[11px] uppercase tracking-[0.12em] text-hcx-text-secondary">
                <StatusDot ok={item.ok} />
                {item.name}
              </p>
              <p className={`mt-1.5 text-sm font-medium ${item.ok ? "text-hcx-text" : "text-hcx-red"}`}>{item.value}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <CommissionForm />

        <section className="hcx-panel rounded-xl border p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-hcx-text">How a piece is made</h2>
          <ol className="mt-4 space-y-3">
            {PIPELINE.map((item, index) => (
              <li key={item.step} className="flex gap-3">
                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-md border border-hcx-cyan/40 font-tech text-[12px] text-hcx-cyan">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block text-sm font-medium text-hcx-text">{item.label}</span>
                  <span className="block text-xs leading-relaxed text-hcx-text-secondary">{item.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="hcx-panel rounded-xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-hcx-text">Recent studio runs</h2>
          <Link href="/admin/review" className={`font-tech text-[12px] text-hcx-cyan hover:underline ${focusRing}`}>
            open review desk ↗
          </Link>
        </div>
        {jobs.length === 0 ? (
          <p className="mt-4 text-sm text-hcx-text-secondary">No studio runs yet. Commission a piece above.</p>
        ) : (
          <ul className="mt-4 divide-y divide-hcx-border">
            {jobs.map((job) => {
              const last = job.log?.[job.log.length - 1];
              const running = job.status === "pending" || job.status === "running";
              const passed = /TEST RUN PASSED/i.test(last?.message ?? "");
              const stepIndex = PIPELINE.findIndex((item) => item.step === job.step);
              return (
                <li key={job.id} className="py-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-tech text-[11px] uppercase tracking-[0.12em] text-hcx-text-secondary">
                        {TYPE_LABEL[job.content_type] ?? job.content_type} ·{" "}
                        {new Date(job.updated_at).toLocaleString("en-AU", { timeZone: "Australia/Sydney", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </p>
                      <p className="mt-1 text-sm font-medium text-hcx-text">{splitNewsTopic(job.topic).headline}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-hcx-text-secondary">{last?.message ?? job.last_error ?? "Waiting to start."}</p>
                    </div>
                    <span
                      className={`flex-none rounded-md border px-2 py-0.5 font-tech text-[10px] uppercase tracking-[0.12em] ${
                        running
                          ? "border-hcx-cyan/40 text-hcx-cyan"
                          : passed
                            ? "border-hcx-cyan/40 bg-hcx-cyan/10 text-hcx-cyan"
                            : "border-hcx-orange/40 text-hcx-orange"
                      }`}
                    >
                      {running ? `${PIPELINE[Math.max(0, stepIndex)]?.label ?? job.step}…` : passed ? "In Review Desk" : "Stopped"}
                    </span>
                  </div>
                  {running ? (
                    <div className="mt-3 flex gap-1" aria-hidden="true">
                      {PIPELINE.map((item, index) => (
                        <span
                          key={item.step}
                          className={`h-1 flex-1 rounded-full ${index < stepIndex ? "bg-hcx-cyan" : index === stepIndex ? "hcx-blink bg-hcx-cyan/70" : "bg-hcx-cyan/10"}`}
                        />
                      ))}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
