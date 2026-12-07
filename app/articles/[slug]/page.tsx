import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { ArticleOutline } from "@/components/articles/ArticleOutline";
import { ReadingProgress } from "@/components/reading/ReadingProgress";
import { StickyOutline } from "@/components/reading/StickyOutline";
import { addHeadingAnchors } from "@/lib/content/heading-anchors";
import { canonicalizeRichContentForStorage } from "@/lib/content/canonical-html-core";

function outlineHeadings(content: string) {
  return addHeadingAnchors(canonicalizeRichContentForStorage(content)).headings.map((heading) => ({
    id: heading.id,
    text: heading.text,
  }));
}
import { ArticleFeaturedVisual } from "@/components/articles/ArticleFeaturedVisual";
import { ArticleContentRenderer } from "@/components/articles/ArticleContentRenderer";
import { ArticleShare } from "@/components/articles/ArticleShare";
import { EditorReviewBox } from "@/components/authors/EditorReviewBox";
import { SITE_EDITOR, authorPath } from "@/lib/authors";
import { SaveContentButton } from "@/components/bookmarks/SaveContentButton";
import { RelatedContentSection } from "@/components/related/RelatedContentSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildArticleMetadata, buildPageMetadata } from "@/lib/seo/metadata";
import { resolveArticleSeo } from "@/lib/articles/seo";
import {
  buildArticleBreadcrumbStructuredData,
  buildArticleStructuredData,
} from "@/lib/seo/article-structured-data";
import { articlePath } from "@/lib/articles";
import {
  getArticleBySlug,
  getPublishedArticleSlugs,
} from "@/lib/supabase/public-articles";
import { getRelatedContent } from "@/lib/supabase/public-related-content";
import { focusRing } from "@/lib/page-data";

export const revalidate = 60;
export const dynamicParams = true;

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getPublishedArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return buildPageMetadata({
      title: "Article Not Found",
      description: "The requested article could not be found.",
      noIndex: true,
    });
  }

  const seo = resolveArticleSeo({
    title: article.title,
    excerpt: article.excerpt,
    seo_title: article.seo_title,
    seo_description: article.seo_description,
    og_title: article.og_title,
    og_description: article.og_description,
    featured_image_alt: article.featured_image_alt,
  });

  return buildArticleMetadata({
    title: seo.metaTitle,
    description: seo.metaDescription,
    path: articlePath(article.slug),
    imageUrl: article.featured_image,
    author: article.author,
    publishedTime: article.publishedAtIso,
    modifiedTime: article.updatedAtIso,
    ogTitle: seo.ogTitle,
    ogDescription: seo.ogDescription,
    imageAlt: seo.imageAlt,
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const related = await getRelatedContent({
    type: "article",
    slug: article.slug,
    category: article.category ?? "Cybersecurity News",
  });

  return (
    <>
      <JsonLd data={buildArticleStructuredData(article)} />
      <JsonLd data={buildArticleBreadcrumbStructuredData(article)} />
      <PageShell>
      <ReadingProgress />
      <Breadcrumb
        items={[
          { label: article.category, href: article.categoryHref },
          { label: article.title },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <article className="mx-auto w-full max-w-[60rem]">
          <header>
            <Link
              href={article.categoryHref}
              className={`text-xs font-semibold uppercase tracking-wide text-hcx-cyan hover:underline ${focusRing}`}
            >
              {article.category}
            </Link>

            <h1 className="mt-4 break-words text-3xl font-bold leading-[1.1] tracking-[-0.02em] text-[#f3f6f4] sm:text-4xl lg:text-[2.9rem]">
              {article.title}
            </h1>

            <p className="mt-5 font-reading text-xl italic leading-relaxed text-[#a9b5af] sm:text-[1.35rem]">
              {article.excerpt}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-y border-hcx-border py-4 text-sm text-hcx-text-secondary">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-medium text-hcx-text/90">
                  {article.author}
                </span>
                <span aria-hidden="true">•</span>
                <span>
                  Reviewed by{" "}
                  <Link
                    href={authorPath(SITE_EDITOR.slug)}
                    className={`font-medium text-hcx-text/90 hover:text-hcx-cyan ${focusRing}`}
                  >
                    {SITE_EDITOR.name}
                  </Link>
                </span>
                <span aria-hidden="true">•</span>
                <time dateTime={article.publishedAtIso}>
                  {article.publishedAtFormatted}
                </time>
                <span aria-hidden="true">•</span>
                <span>{article.readTime}</span>
              </div>
              <SaveContentButton
                contentType="article"
                contentId={article.id}
                returnTo={articlePath(article.slug)}
              />
            </div>
          </header>

          <div className="mt-8 overflow-hidden rounded-xl border border-hcx-border">
            <ArticleFeaturedVisual
              featured_image={article.featured_image}
              pattern={article.pattern}
              title={article.title}
              imageAlt={article.featured_image_alt}
              className="aspect-video h-auto"
              sizes="(min-width: 1024px) 768px, 100vw"
              priority
            />
          </div>

          <div className="mt-12 xl:grid xl:grid-cols-[13rem_minmax(0,1fr)] xl:gap-12">
            <aside className="hidden xl:block">
              {article.content ? (
                <StickyOutline headings={outlineHeadings(article.content)} readTime={article.readTime} />
              ) : null}
            </aside>
            <div className="hcx-dropcap mx-auto max-w-[44rem] xl:mx-0">
              {article.content ? (
                <>
                  <div className="xl:hidden">
                    <ArticleOutline content={article.content} />
                  </div>
                  <ArticleContentRenderer content={article.content} />
                </>
              ) : (
                <p className="text-base leading-relaxed text-hcx-text-secondary">
                  Full article content is not available.
                </p>
              )}
            </div>
          </div>

          <EditorReviewBox />

          <footer className="mt-12 border-t border-hcx-border pt-8">
            <ArticleShare title={article.title} slug={article.slug} />
          </footer>
        </article>

        {related.length > 0 ? (
          <div className="mx-auto mt-14 max-w-7xl">
            <RelatedContentSection items={related} />
          </div>
        ) : null}
      </div>
    </PageShell>
    </>
  );
}
