import { PolishAllButton } from "@/components/admin/dashboard/PolishAllButton";
import { findPolishCandidates } from "@/lib/content/editorial-polish";
import { createClient } from "@/lib/supabase/server";

const typeLabel = { article: "Article", tutorial: "Tutorial", lab: "Cyber lab" } as const;

export async function DashboardEditorialPolish() {
  let candidates: Awaited<ReturnType<typeof findPolishCandidates>> = [];
  try {
    candidates = await findPolishCandidates(await createClient());
  } catch {
    candidates = [];
  }

  return (
    <section className="hcx-panel rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="hcx-eyebrow">Editorial clean-up</p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight text-hcx-text">
            Robotic wording in existing content
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-hcx-text-secondary">
            Removes sentences that describe the AI research process (for example &ldquo;the supplied
            evidence does not establish…&rdquo;) and plain-text &ldquo;see HCX&apos;s article&rdquo;
            references. Facts, sources and links are kept.
          </p>
        </div>
        <PolishAllButton count={candidates.length} />
      </div>

      {candidates.length === 0 ? (
        <p className="mt-5 text-sm text-hcx-green">All content reads cleanly. ✓</p>
      ) : (
        <ul className="mt-5 divide-y divide-hcx-border">
          {candidates.map((item) => (
            <li key={`${item.contentType}-${item.id}`} className="py-3">
              <p className="font-tech text-[10px] uppercase tracking-[0.14em] text-hcx-text-secondary/70">
                {typeLabel[item.contentType]} · {item.status} · {Object.keys(item.updates).join(", ")}
              </p>
              <p className="mt-1 text-sm font-medium text-hcx-text">{item.title}</p>
              <p className="mt-1 text-xs text-hcx-orange">
                Found: {item.phrases.map((phrase) => `“${phrase}”`).join(", ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
