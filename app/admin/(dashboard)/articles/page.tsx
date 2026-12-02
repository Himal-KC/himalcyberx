import Link from "next/link";
import { AdminHero, AdminStatGrid, adminPrimaryButton, adminSecondaryButton } from "@/components/admin/ui/AdminUi";
import { averageScore, countSince, weeklyCounts } from "@/lib/admin/trends";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminFlashBanner } from "@/components/admin/AdminFlashBanner";
import { ArticlesListFilters } from "@/components/admin/articles/ArticlesListFilters";
import { ArticlesTable } from "@/components/admin/articles/ArticlesTable";
import {
  applyArticleListFilters,
  articleListFiltersAreActive,
  parseArticleListFilters,
} from "@/lib/admin/article-list";
import { getAdminArticles, getAdminCategories } from "@/lib/supabase/admin-articles";

export const metadata: Metadata = {
  title: "Articles | HCX Admin",
  robots: { index: false, follow: false },
};

interface AdminArticlesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminArticlesPage({
  searchParams,
}: AdminArticlesPageProps) {
  const params = await searchParams;
  const filters = parseArticleListFilters(params);
  const [articles, categories] = await Promise.all([
    getAdminArticles(),
    getAdminCategories(),
  ]);
  const filteredArticles = applyArticleListFilters(articles, filters);

  return (
    <div>
      <AdminHero
        eyebrow="Content"
        title="Articles"
        accent="newsroom."
        description="News, analysis and advisories. Auto-published pieces appear here too."
        actions={
          <>
            <Link href="/articles" target="_blank" className={adminSecondaryButton}>
              View on site ↗
            </Link>
            <Link href="/admin/articles/new" className={adminPrimaryButton}>
              + New article
            </Link>
          </>
        }
      />

      <AdminStatGrid
        stats={[
          {
            label: "Published",
            value: articles.filter((article) => article.status === "published").length,
            note: `${countSince(articles.map((article) => article.published_at), 30)} in the last 30 days`,
            spark: weeklyCounts(articles.map((article) => article.published_at)),
            href: "/admin/articles?status=published",
            highlight: true,
          },
          {
            label: "Drafts",
            value: articles.filter((article) => article.status === "draft").length,
            note: "Waiting to be finished",
            href: "/admin/articles?status=draft",
          },
          {
            label: "Auto-published",
            value: articles.filter((article) => article.ai_generated && article.status === "published").length,
            note: "Written by the auto-publisher",
            spark: weeklyCounts(articles.filter((article) => article.ai_generated).map((article) => article.published_at)),
            color: "#4FE3C1",
          },
          {
            label: "Avg quality",
            value: averageScore(articles.map((article) => article.quality_score)) ?? "—",
            note: "Fact-check score",
            color: "#ffb020",
          },
        ]}
      />

      {params.success && typeof params.success === "string" ? (
        <AdminFlashBanner type={params.success} />
      ) : null}

      <div className="mb-6">
        <Suspense fallback={null}>
          <ArticlesListFilters filters={filters} categories={categories} />
        </Suspense>
      </div>

      <ArticlesTable
        articles={filteredArticles}
        totalCount={articles.length}
        hasActiveFilters={articleListFiltersAreActive(filters)}
      />
    </div>
  );
}
