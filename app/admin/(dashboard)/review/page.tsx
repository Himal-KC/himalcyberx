import type { Metadata } from "next";
import Link from "next/link";
import { ReviewPublishButton } from "@/components/admin/review/ReviewPublishButton";
import { AdminThumb } from "@/components/admin/ui/AdminThumb";
import { AdminHero, adminCard, adminSecondaryButton } from "@/components/admin/ui/AdminUi";
import { getReviewDetail, getReviewQueue, type ReviewContentType } from "@/lib/admin/review-desk";
import { focusRing } from "@/lib/page-data";

export const metadata: Metadata = {
  title: "Review Desk | HimalCyberX Admin",
  robots: { index: false, follow: false },
};

const TYPE_LABEL: Record<ReviewContentType, string> = { article: "Article", tutorial: "Tutorial", lab: "Cyber lab" };

function safeHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "Source";
  }
}

function timeAgo(iso: string): string {
  const minutes = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export default async function ReviewDeskPage({
  searchParams,
}: {
  searchParams: Promise<{ item?: string }>;
}) {
  const { item: selectedKey } = await searchParams;
  const queue = await getReviewQueue();
  const selected = queue.find((entry) => entry.key === selectedKey) ?? queue[0] ?? null;
  const detail = selected ? await getReviewDetail(selected) : null;

  return (
    <div>
      <AdminHero
        eyebrow="Review"
        title="Review Desk"
        accent="sign-off."
        description="Drafts written by the auto-publisher and test runs. Read the piece, check the sources and fact-check notes, then publish or edit."
      />

      {queue.length === 0 ? (
        <section className={`${adminCard} p-8 text-center`}>
          <p className="text-lg font-semibold text-hcx-text">Nothing waiting for review</p>
          <p className="mt-2 text-sm text-hcx-text-secondary">
            Auto-published pieces go live on their own. Test runs and held-back drafts appear here.
          </p>
        </section>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,18rem)_minmax(0,1fr)_minmax(0,20rem)]">
          {/* Queue */}
          <section className={`${adminCard} p-4`} aria-label="Pending queue">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-semibold text-hcx-text">Pending queue</h2>
              <span className="rounded-full bg-hcx-cyan/15 px-2 py-0.5 text-[11px] font-semibold text-hcx-cyan">{queue.length}</span>
            </div>
            <ul className="mt-3 max-h-[70vh] space-y-2 overflow-y-auto pr-1">
              {queue.map((entry) => {
                const active = entry.key === selected?.key;
                return (
                  <li key={entry.key}>
                    <Link
                      href={`/admin/review?item=${encodeURIComponent(entry.key)}`}
                      scroll={false}
                      className={`flex items-start gap-3 rounded-2xl border p-2.5 transition ${focusRing} ${
                        active
                          ? "border-transparent bg-gradient-to-r from-[#00ff8c] to-[#00e07c] text-[#04130e]"
                          : "border-hcx-border bg-hcx-bg/40 hover:border-hcx-cyan/30"
                      }`}
                    >
                      <AdminThumb src={entry.featuredImage} title={entry.title} />
                      <span className="min-w-0">
                        <span className={`block text-[10px] font-semibold uppercase tracking-wide ${active ? "text-[#04130e]/70" : "text-hcx-text-secondary"}`}>
                          {TYPE_LABEL[entry.type]} · {timeAgo(entry.createdAt)}
                        </span>
                        <span className={`mt-0.5 line-clamp-2 block text-sm font-medium ${active ? "text-[#04130e]" : "text-hcx-text"}`}>
                          {entry.title}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Draft preview */}
          <section className={`${adminCard} min-w-0 p-5 sm:p-6`} aria-label="Draft preview">
            {detail ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-hcx-text-secondary">
                      {TYPE_LABEL[detail.type]}
                      {detail.category ? ` · ${detail.category}` : ""}
                    </p>
                    <h2 className="mt-1 text-xl font-semibold leading-snug text-hcx-text">{detail.title}</h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-hcx-orange/15 px-2.5 py-1 text-[11px] font-semibold text-hcx-orange">
                    <span className="h-1.5 w-1.5 rounded-full bg-hcx-orange" />
                    Draft
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <ReviewPublishButton itemKey={detail.key} />
                  <Link href={detail.editHref} className={adminSecondaryButton}>
                    Edit draft
                  </Link>
                </div>

                {detail.featuredImage ? (
                  // eslint-disable-next-line @next/next/no-img-element -- admin preview of the stored cover
                  <img
                    src={detail.featuredImage}
                    alt={detail.featuredImageAlt ?? ""}
                    className="mt-5 aspect-[16/9] w-full rounded-2xl border border-hcx-border object-cover"
                  />
                ) : null}

                {detail.summary ? <p className="mt-5 text-base leading-relaxed text-hcx-text-secondary">{detail.summary}</p> : null}

                <div className="article-content mt-6 space-y-8 text-[15px] leading-relaxed text-hcx-text/90 [&_a]:text-hcx-cyan [&_code]:rounded [&_code]:bg-white/5 [&_code]:px-1 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-hcx-text [&_h3]:mt-4 [&_h3]:font-semibold [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-3 [&_pre]:mt-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-hcx-border [&_pre]:bg-black/40 [&_pre]:p-3 [&_ul]:list-disc [&_ul]:pl-5">
                  {detail.sections.map((section) => (
                    <section key={section.label}>
                      {detail.sections.length > 1 ? (
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-hcx-cyan">{section.label}</p>
                      ) : null}
                      <div dangerouslySetInnerHTML={{ __html: section.html }} />
                    </section>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-hcx-text-secondary">This draft could not be loaded.</p>
            )}
          </section>

          {/* Evidence */}
          <aside className="space-y-4" aria-label="Evidence">
            <section className={`${adminCard} p-5`}>
              <h2 className="text-sm font-semibold text-hcx-text">Fact-check</h2>
              <div className="mt-3 flex items-center gap-3">
                <div className="grid h-14 w-14 place-items-center rounded-full border-4 border-hcx-cyan/30 text-lg font-semibold text-hcx-cyan tabular-nums">
                  {detail?.qualityScore ?? "—"}
                </div>
                <p className="text-xs text-hcx-text-secondary">Quality score from the fact-checker (out of 100).</p>
              </div>
              {detail && detail.notes.length > 0 ? (
                <ul className="mt-4 space-y-2">
                  {detail.notes.map((note, index) => {
                    const fixed = note.includes("(fixed)");
                    const major = note.startsWith("major");
                    return (
                      <li key={`${index}-${note.slice(0, 20)}`} className="flex gap-2 rounded-xl border border-hcx-border bg-hcx-bg/40 p-2.5 text-xs leading-relaxed text-hcx-text-secondary">
                        <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${fixed ? "bg-hcx-green" : major ? "bg-hcx-red" : "bg-hcx-orange"}`} />
                        <span>{note.replace(/^(major|minor)( \(fixed\))?:\s*/, "")}</span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 text-xs text-hcx-text-secondary">No fact-check notes recorded for this draft.</p>
              )}
            </section>

            <section className={`${adminCard} p-5`}>
              <h2 className="text-sm font-semibold text-hcx-text">Sources</h2>
              {detail && detail.sources.length > 0 ? (
                <ol className="mt-3 space-y-2">
                  {detail.sources.map((source) => (
                    <li key={source.id}>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`block rounded-xl border border-hcx-border bg-hcx-bg/40 p-2.5 transition hover:border-hcx-cyan/40 ${focusRing}`}
                      >
                        <span className="block text-[10px] font-semibold uppercase tracking-wide text-hcx-cyan">
                          {source.publisher ?? safeHost(source.url)}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-xs text-hcx-text">{source.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 text-xs text-hcx-text-secondary">Sources are listed at the end of the draft.</p>
              )}
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
