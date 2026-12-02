import type { Metadata } from "next";
import { AdminHero } from "@/components/admin/ui/AdminUi";
import { unstable_noStore as noStore } from "next/cache";
import { redirect } from "next/navigation";
import { AgentCapabilitiesStatusStrip } from "@/components/admin/agent/AgentCapabilitiesStatusStrip";
import { AgentTopicAnalyzer } from "@/components/admin/agent/AgentTopicAnalyzer";
import { loadAgentCapabilitiesStatus } from "@/lib/agent/capabilities/load-agent-capabilities-status";
import {
  buildAgentPageComponentKey,
  buildAgentRunResumeHref,
  parseAgentRunPageSearchParams,
  shouldAutoRedirectToHydratedRun,
} from "@/lib/agent/resume/resume-core";
import { resolveAgentPageHydration } from "@/lib/agent/resume/resume-run";
import { getAuthenticatedServerClient } from "@/lib/supabase/admin-session";

export const metadata: Metadata = {
  title: "HCX Agent | HCX Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminAgentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  noStore();
  const params = await searchParams;
  const query = parseAgentRunPageSearchParams(params);
  const auth = await getAuthenticatedServerClient("adminAgentPage");

  const [resolved, capabilitiesSnapshot] = auth.ok
    ? await Promise.all([
        resolveAgentPageHydration(auth.supabase, {
          requestedRunId: query.requestedRunId,
          startNew: query.startNew,
        }),
        loadAgentCapabilitiesStatus(auth.supabase),
      ])
    : [
        {
          hydration: null,
          resumableRuns: [],
          hydrationError: null,
          activeRunId: null,
        },
        null,
      ];

  if (
    auth.ok &&
    shouldAutoRedirectToHydratedRun({
      query,
      hasHydration: Boolean(resolved.hydration),
    })
  ) {
    redirect(buildAgentRunResumeHref(resolved.hydration!.agentRunId));
  }

  return (
    <div>
      <AdminHero
        eyebrow="Content automation"
        title="HCX Content Agent"
        accent="studio."
        description="Research, write, fact-check and prepare a single piece by hand. The daily auto-publisher runs on its own; use this for one-off pieces."
      />
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-hcx-text-secondary">
          Research, create, verify and prepare high-quality cybersecurity
          content for HimalCyberX. Choose a content type and analyze how your
          topic fits the existing site before generation begins.
        </p>
      </div>

      {capabilitiesSnapshot ? (
        <AgentCapabilitiesStatusStrip snapshot={capabilitiesSnapshot} />
      ) : null}

      <AgentTopicAnalyzer
        key={buildAgentPageComponentKey(query)}
        resumableRuns={resolved.resumableRuns}
        initialHydration={resolved.hydration}
        hydrationError={resolved.hydrationError}
        activeRunId={resolved.activeRunId}
        startNew={query.startNew}
      />
    </div>
  );
}
