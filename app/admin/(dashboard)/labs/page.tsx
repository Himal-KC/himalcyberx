import Link from "next/link";
import { AdminHero, AdminStatGrid, adminPrimaryButton, adminSecondaryButton } from "@/components/admin/ui/AdminUi";
import { averageScore, countSince, weeklyCounts } from "@/lib/admin/trends";
import type { Metadata } from "next";
import { Suspense } from "react";
import { LabsListFilters } from "@/components/admin/labs/LabsListFilters";
import { LabsTable } from "@/components/admin/labs/LabsTable";
import {
  applyLabListFilters,
  getLabCategoryOptions,
  labListFiltersAreActive,
  parseLabListFilters,
} from "@/lib/admin/lab-list";
import { getAdminLabs } from "@/lib/supabase/admin-labs";

export const metadata: Metadata = {
  title: "Cyber Labs | HCX Admin",
  robots: { index: false, follow: false },
};

interface AdminLabsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminLabsPage({
  searchParams,
}: AdminLabsPageProps) {
  const params = await searchParams;
  const filters = parseLabListFilters(params);
  const labs = await getAdminLabs();
  const filteredLabs = applyLabListFilters(labs, filters);
  const categories = getLabCategoryOptions(labs);

  return (
    <div>
      <AdminHero
        eyebrow="Learning"
        title="Cyber labs"
        accent="hands-on."
        description="Hands-on investigations with real tools and sample evidence."
        actions={
          <>
            <Link href="/cyber-lab" target="_blank" className={adminSecondaryButton}>
              View on site ↗
            </Link>
            <Link href="/admin/labs/new" className={adminPrimaryButton}>
              + New lab
            </Link>
          </>
        }
      />

      <AdminStatGrid
        stats={[
          {
            label: "Published",
            value: labs.filter((item) => item.status === "published").length,
            note: `${countSince(labs.map((item) => item.published_at), 30)} in the last 30 days`,
            spark: weeklyCounts(labs.map((item) => item.published_at)),
            highlight: true,
          },
          {
            label: "Drafts",
            value: labs.filter((item) => item.status === "draft").length,
            note: "Waiting to be finished",
          },
          {
            label: "Auto-published",
            value: labs.filter((item) => item.ai_generated && item.status === "published").length,
            note: "Written by the auto-publisher",
            spark: weeklyCounts(labs.filter((item) => item.ai_generated).map((item) => item.published_at)),
            color: "#00ff8c",
          },
          {
            label: "Avg quality",
            value: averageScore(labs.map((item) => item.quality_score)) ?? "—",
            note: "Fact-check score",
            color: "#ffb020",
          },
        ]}
      />

      <div className="mb-6">
        <Suspense fallback={null}>
          <LabsListFilters filters={filters} categories={categories} />
        </Suspense>
      </div>

      <LabsTable
        labs={filteredLabs}
        totalCount={labs.length}
        hasActiveFilters={labListFiltersAreActive(filters)}
      />
    </div>
  );
}
