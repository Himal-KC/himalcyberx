import type { Metadata } from "next";
import {
  AiUsageCard,
  ContentMixCard,
  DashboardKpiCards,
  MonthlyGoalCard,
  PipelineRow,
  LiveJobCard,
  PublisherHealthCard,
  PublishingCalendar,
  ReviewDeskTeaser,
  ReadersByCountryCard,
  TodayAgendaCard,
  TodayHighlightCard,
  ViewsTrendCard,
  WeeklyPublishingChart,
} from "@/components/admin/dashboard/DashboardBento";
import { DashboardAutoPublish } from "@/components/admin/dashboard/DashboardAutoPublish";
import { DashboardEditorialPolish } from "@/components/admin/dashboard/DashboardEditorialPolish";
import { DashboardQuickActions } from "@/components/admin/dashboard/DashboardQuickActions";
import { DashboardRecentContent } from "@/components/admin/dashboard/DashboardRecentContent";
import { DashboardRecentMessages } from "@/components/admin/dashboard/DashboardRecentMessages";
import { DashboardRecentSubscribers } from "@/components/admin/dashboard/DashboardRecentSubscribers";
import { DashboardScheduledContent } from "@/components/admin/dashboard/DashboardScheduledContent";
import { getDashboardInsights } from "@/lib/admin/dashboard-insights";
import { getReviewQueue } from "@/lib/admin/review-desk";
import { getEmailStatus } from "@/lib/admin/email-status";
import { SubscriberEmailCard } from "@/components/admin/dashboard/SubscriberEmailCard";
import { getAdminDashboardData } from "@/lib/supabase/admin-queries";

export const metadata: Metadata = {
  title: "Admin Overview | HimalCyberX",
  robots: { index: false, follow: false },
};

export default async function AdminOverviewPage() {
  const [dashboard, insights, reviewQueue, emailStatus] = await Promise.all([
    getAdminDashboardData(),
    getDashboardInsights(),
    getReviewQueue(),
    getEmailStatus(),
  ]);

  return (
    <div className="space-y-5">
      <header>
        <p className="hcx-eyebrow">{"// overview"}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-hcx-text">
          Security operations <span className="text-hcx-cyan [text-shadow:0_0_24px_rgba(0,255,140,0.45)]">console</span>
        </h1>
        <p className="mt-1.5 font-tech text-[12px] text-hcx-text-secondary">
          Publishing pipeline, readers and site health at a glance.
        </p>
      </header>

      <DashboardKpiCards insights={insights} subscribers={dashboard.stats.subscribers} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <PublisherHealthCard insights={insights} />
        <TodayHighlightCard insights={insights} />
        <LiveJobCard insights={insights} />
        <ReadersByCountryCard insights={insights} />
      </div>

      <PipelineRow insights={insights} />

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="xl:col-span-4">
          <WeeklyPublishingChart insights={insights} />
        </div>
        <div className="min-w-0 xl:col-span-5">
          <PublishingCalendar insights={insights} />
        </div>
        <div className="xl:col-span-3">
          <TodayAgendaCard insights={insights} />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <ViewsTrendCard insights={insights} />
        </div>
        <div className="md:grid md:grid-cols-2 md:gap-4 xl:col-span-6">
          <MonthlyGoalCard insights={insights} />
          <div className="mt-4 md:mt-0">
            <AiUsageCard insights={insights} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ContentMixCard insights={insights} />
        <ReviewDeskTeaser count={reviewQueue.length} latest={reviewQueue[0]?.title ?? null} />
      </div>

      <DashboardAutoPublish />

      <SubscriberEmailCard status={emailStatus} />

      <DashboardEditorialPolish />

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
