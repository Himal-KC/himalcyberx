import type { Metadata } from "next";
import { DashboardAutoPublish } from "@/components/admin/dashboard/DashboardAutoPublish";
import { DashboardEditorialPolish } from "@/components/admin/dashboard/DashboardEditorialPolish";
import { DashboardContentStatusOverview } from "@/components/admin/dashboard/DashboardContentStatusOverview";
import { DashboardQuickActions } from "@/components/admin/dashboard/DashboardQuickActions";
import { DashboardRecentContent } from "@/components/admin/dashboard/DashboardRecentContent";
import { DashboardRecentMessages } from "@/components/admin/dashboard/DashboardRecentMessages";
import { DashboardRecentSubscribers } from "@/components/admin/dashboard/DashboardRecentSubscribers";
import { DashboardScheduledContent } from "@/components/admin/dashboard/DashboardScheduledContent";
import { DashboardStatsGrid } from "@/components/admin/dashboard/DashboardStatsGrid";
import { getAdminDashboardData } from "@/lib/supabase/admin-queries";

export const metadata: Metadata = {
  title: "Admin Overview | HimalCyberX",
  robots: { index: false, follow: false },
};

export default async function AdminOverviewPage() {
  const dashboard = await getAdminDashboardData();

  return (
    <div className="space-y-6">
      <header className="mb-2">
        <p className="hcx-eyebrow">
          Overview
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-hcx-text">
          Welcome back to{" "}
          <span className="font-display italic text-hcx-cyan">mission control.</span>
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-hcx-text-secondary">
          Manage HimalCyberX content, learning resources and community activity.
        </p>
      </header>

      <DashboardStatsGrid stats={dashboard.stats} />

      <DashboardAutoPublish />

      <DashboardEditorialPolish />

      <DashboardContentStatusOverview overview={dashboard.articleStatusOverview} />

      <div className="grid gap-6 xl:grid-cols-2">
        <DashboardScheduledContent items={dashboard.scheduledArticles} />
        <DashboardQuickActions />
      </div>

      <DashboardRecentContent items={dashboard.recentContent} />

      <div className="grid gap-6 xl:grid-cols-2">
        <DashboardRecentMessages messages={dashboard.recentMessages} />
        <DashboardRecentSubscribers subscribers={dashboard.recentSubscribers} />
      </div>
    </div>
  );
}
