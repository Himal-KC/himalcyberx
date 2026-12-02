import Link from "next/link";
import { AdminHero, AdminStatGrid, adminPrimaryButton, adminSecondaryButton } from "@/components/admin/ui/AdminUi";
import { averageScore, countSince, weeklyCounts } from "@/lib/admin/trends";
import type { Metadata } from "next";
import { Suspense } from "react";
import { TutorialsListFilters } from "@/components/admin/tutorials/TutorialsListFilters";
import { TutorialsTable } from "@/components/admin/tutorials/TutorialsTable";
import {
  applyTutorialListFilters,
  getTutorialCategoryOptions,
  parseTutorialListFilters,
  tutorialListFiltersAreActive,
} from "@/lib/admin/tutorial-list";
import { getAdminTutorials } from "@/lib/supabase/admin-tutorials";

export const metadata: Metadata = {
  title: "Tutorials | HCX Admin",
  robots: { index: false, follow: false },
};

interface AdminTutorialsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminTutorialsPage({
  searchParams,
}: AdminTutorialsPageProps) {
  const params = await searchParams;
  const filters = parseTutorialListFilters(params);
  const tutorials = await getAdminTutorials();
  const filteredTutorials = applyTutorialListFilters(tutorials, filters);
  const categories = getTutorialCategoryOptions(tutorials);

  return (
    <div>
      <AdminHero
        eyebrow="Learning"
        title="Tutorials"
        accent="guides."
        description="Step-by-step practical guides for defenders and students."
        actions={
          <>
            <Link href="/tutorials" target="_blank" className={adminSecondaryButton}>
              View on site ↗
            </Link>
            <Link href="/admin/tutorials/new" className={adminPrimaryButton}>
              + New tutorial
            </Link>
          </>
        }
      />

      <AdminStatGrid
        stats={[
          {
            label: "Published",
            value: tutorials.filter((item) => item.status === "published").length,
            note: `${countSince(tutorials.map((item) => item.published_at), 30)} in the last 30 days`,
            spark: weeklyCounts(tutorials.map((item) => item.published_at)),
            highlight: true,
          },
          {
            label: "Drafts",
            value: tutorials.filter((item) => item.status === "draft").length,
            note: "Waiting to be finished",
          },
          {
            label: "Auto-published",
            value: tutorials.filter((item) => item.ai_generated && item.status === "published").length,
            note: "Written by the auto-publisher",
            spark: weeklyCounts(tutorials.filter((item) => item.ai_generated).map((item) => item.published_at)),
            color: "#4FE3C1",
          },
          {
            label: "Avg quality",
            value: averageScore(tutorials.map((item) => item.quality_score)) ?? "—",
            note: "Fact-check score",
            color: "#ffb020",
          },
        ]}
      />

      <div className="mb-6">
        <Suspense fallback={null}>
          <TutorialsListFilters filters={filters} categories={categories} />
        </Suspense>
      </div>

      <TutorialsTable
        tutorials={filteredTutorials}
        totalCount={tutorials.length}
        hasActiveFilters={tutorialListFiltersAreActive(filters)}
      />
    </div>
  );
}
