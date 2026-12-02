import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorAvatar } from "@/components/authors/AuthorAvatar";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { AUTHORS, authorPath, getAuthorBySlug } from "@/lib/authors";
import { focusRing } from "@/lib/page-data";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { organizationStructuredDataId } from "@/lib/seo/site-structured-data";
import { getSiteUrl } from "@/lib/seo/site-url";
import { getLatestArticles } from "@/lib/supabase/public-articles";

export const revalidate = 3600;

export function generateStaticParams() {
  return AUTHORS.map((author) => ({ slug: author.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);
  if (!author) {
    return {};
  }
  return buildPageMetadata({
    title: `${author.name} — ${author.role}`,
    description: author.shortBio,
    path: authorPath(author.slug),
  });
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);
  if (!author) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const latest = await getLatestArticles(6);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      "@id": `${siteUrl}${authorPath(author.slug)}#person`,
      name: author.name,
      jobTitle: author.role,
      description: author.shortBio,
      url: `${siteUrl}${authorPath(author.slug)}`,
      ...(author.image ? { image: `${siteUrl}${author.image}` } : {}),
      sameAs: author.links.map((link) => link.href),
      knowsAbout: author.knowsAbout,
      worksFor: { "@id": organizationStructuredDataId(siteUrl) },
      homeLocation: { "@type": "Place", name: author.location },
    },
  };

  return (
    <PageShell>
      <JsonLd data={personJsonLd} />
      <Breadcrumb items={[{ label: "About", href: "/about" }, { label: author.name }]} />

      <section className="relative overflow-hidden border-b border-hcx-border">
        <div className="hcx-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto flex max-w-5xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-center sm:px-6 sm:py-16 lg:px-8">
          <AuthorAvatar author={author} size={104} />
          <div>
            <p className="hcx-eyebrow">Author profile</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] text-hcx-text sm:text-5xl">
              {author.name}
            </h1>
            <p className="mt-2 text-lg text-hcx-text-secondary">{author.role}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {author.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer me"
                  className={`rounded-full border border-hcx-border px-3 py-1 text-sm text-hcx-text-secondary transition-colors hover:border-hcx-cyan/40 hover:text-hcx-text ${focusRing}`}
                >
                  {link.label} ↗
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.6fr_1fr] lg:px-8">
        <div>
          <h2 className="text-xl font-semibold text-hcx-text">About</h2>
          <div className="mt-4 space-y-4 text-base leading-relaxed text-hcx-text-secondary">
            {author.bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <aside className="hcx-panel h-fit rounded-2xl p-5">
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="font-tech text-[10px] uppercase tracking-[0.16em] text-hcx-text-secondary/70">Education</dt>
              <dd className="mt-1 text-hcx-text">{author.education}</dd>
            </div>
            <div>
              <dt className="font-tech text-[10px] uppercase tracking-[0.16em] text-hcx-text-secondary/70">Based in</dt>
              <dd className="mt-1 text-hcx-text">{author.location}</dd>
            </div>
            <div>
              <dt className="font-tech text-[10px] uppercase tracking-[0.16em] text-hcx-text-secondary/70">Focus areas</dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {author.knowsAbout.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-full border border-hcx-border px-2.5 py-0.5 text-xs text-hcx-text-secondary"
                  >
                    {topic}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </aside>
      </div>

      {latest.length > 0 ? (
        <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
          <h2 className="text-xl font-semibold text-hcx-text">Latest research reviewed for HimalCyberX</h2>
          <ul className="mt-5 divide-y divide-hcx-border border-y border-hcx-border">
            {latest.map((article) => (
              <li key={article.slug}>
                <Link
                  href={`/articles/${article.slug}`}
                  className={`flex flex-col gap-1 py-4 transition-colors hover:text-hcx-cyan sm:flex-row sm:items-baseline sm:justify-between ${focusRing}`}
                >
                  <span className="font-medium text-hcx-text">{article.title}</span>
                  <span className="shrink-0 text-xs text-hcx-text-secondary">
                    {article.publishedAtFormatted}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </PageShell>
  );
}
