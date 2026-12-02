import type { Metadata } from "next";
import Link from "next/link";
import { AboutContent } from "@/components/about/AboutContent";
import { AuthorAvatar } from "@/components/authors/AuthorAvatar";
import { SITE_EDITOR, authorPath } from "@/lib/authors";
import { focusRing } from "@/lib/page-data";
import { PageShell } from "@/components/layout/PageShell";
import { PageHero } from "@/components/layout/PageHero";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getSiteSettings } from "@/lib/settings/site-settings";

export const metadata: Metadata = buildPageMetadata({
  title: "About | Cybersecurity Research & Learning",
  description:
    "Learn about HimalCyberX, its cybersecurity research focus, editorial approach, source standards and commitment to practical, defensive security education.",
  path: "/about",
});

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <PageShell>
      <Breadcrumb items={[{ label: "About" }]} />
      <PageHero
        label="About HimalCyberX"
        title="Cybersecurity Research, Learning & Practical Security"
        description="HimalCyberX is an independent cybersecurity research and learning platform focused on threat intelligence, vulnerability research, digital forensics, cyber labs, tutorials, AI security and defensive security education."
        supportingText="We publish practical, evidence-based content to help readers understand real threats and apply responsible defensive security practices."
        compact
      />
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="hcx-panel flex flex-col gap-5 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-8">
          <AuthorAvatar author={SITE_EDITOR} size={88} />
          <div className="min-w-0 flex-1">
            <p className="hcx-eyebrow">Founder</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-hcx-text">
              {SITE_EDITOR.name}
            </h2>
            <p className="text-sm text-hcx-text-secondary">{SITE_EDITOR.role}</p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-hcx-text-secondary">
              {SITE_EDITOR.shortBio}
            </p>
          </div>
          <Link
            href={authorPath(SITE_EDITOR.slug)}
            className={`shrink-0 rounded-full border border-hcx-border px-5 py-2 text-sm font-semibold text-hcx-text transition-colors hover:border-hcx-cyan/40 ${focusRing}`}
          >
            View profile
          </Link>
        </div>
      </section>
      <AboutContent settings={settings} />
    </PageShell>
  );
}
