import type { Metadata } from "next";
import { FounderProfile } from "@/components/about/FounderProfile";
import Link from "next/link";
import { notFound } from "next/navigation";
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

      {/* Same founder profile as the About page, so both look the same. */}
      <FounderProfile />

      {latest.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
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
