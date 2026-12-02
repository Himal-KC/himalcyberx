import { AnalyticsAverageEngagement } from "@/components/admin/analytics/AnalyticsAverageEngagement";
import { AnalyticsBreakdown } from "@/components/admin/analytics/AnalyticsBreakdown";
import { ViewsTrendChart } from "@/components/admin/dashboard/ViewsTrendChart";
import { AdminHero, AdminStatGrid, adminCard } from "@/components/admin/ui/AdminUi";
import { AnalyticsRecentContentPerformance } from "@/components/admin/analytics/AnalyticsRecentContentPerformance";
import { AnalyticsShareEngagement } from "@/components/admin/analytics/AnalyticsShareEngagement";
import { AnalyticsTopContent } from "@/components/admin/analytics/AnalyticsTopContent";
import { AnalyticsUnavailableBanner } from "@/components/admin/analytics/AnalyticsUnavailableBanner";
import { AnalyticsViewsOverTime } from "@/components/admin/analytics/AnalyticsViewsOverTime";
import { ANALYTICS_CONSENT_NOTICE } from "@/lib/analytics/admin-dashboard-constants";
import type { AdminAnalyticsLoadResult } from "@/lib/analytics/ga4-types";

interface AnalyticsDashboardProps {
  result: AdminAnalyticsLoadResult;
}

function sortedDaily<T extends { date: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => a.date.localeCompare(b.date));
}

function formatFetchedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }

  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function AnalyticsDashboard({ result }: AnalyticsDashboardProps) {
  const unavailable = result.status === "unavailable";

  return (
    <div className="space-y-6">
      <AdminHero
        eyebrow="Audience"
        title="Analytics"
        accent="pulse."
        description="Public site usage from Google Analytics 4. Admin and agent activity are not counted."
      />

      <p
        className="rounded-lg border border-hcx-cyan/20 bg-hcx-cyan/5 px-4 py-3 text-sm text-hcx-text-secondary"
        role="note"
      >
        {ANALYTICS_CONSENT_NOTICE}
      </p>

      {unavailable ? (
        <AnalyticsUnavailableBanner message={result.message} />
      ) : (
        <p className="text-xs text-hcx-text-secondary">
          Last refreshed {formatFetchedAt(result.fetchedAt)} (cached up to{" "}
          {Math.round(result.cacheMaxAgeSeconds / 60)} minutes).
        </p>
      )}

      {unavailable ? null : (
        <>
          <AdminStatGrid
            stats={[
              {
                label: "Views · 30 days",
                value: result.data.kpis.viewsLast30Days.toLocaleString("en-AU"),
                note: "Page views",
                spark: sortedDaily(result.data.viewsOverTime).map((row) => row.views),
                highlight: true,
              },
              {
                label: "Views · 7 days",
                value: result.data.kpis.viewsLast7Days.toLocaleString("en-AU"),
                note: "Page views",
                spark: sortedDaily(result.data.viewsOverTime).slice(-7).map((row) => row.views),
              },
              {
                label: "Views today",
                value: result.data.kpis.viewsToday.toLocaleString("en-AU"),
                note: "Since midnight",
                color: "#4FE3C1",
              },
              {
                label: "Active readers · 7 days",
                value: result.data.kpis.activeUsersLast7Days.toLocaleString("en-AU"),
                note: "Unique users",
                color: "#ffb020",
              },
            ]}
          />

          <section className={`${adminCard} p-5`} aria-label="Views over time">
            <h2 className="text-sm font-semibold text-hcx-text">Views over time</h2>
            <p className="mt-0.5 text-xs text-hcx-text-secondary">Daily page views · tap or hover for a day</p>
            {result.data.viewsOverTime.length >= 2 ? (
              <ViewsTrendChart series={sortedDaily(result.data.viewsOverTime)} />
            ) : (
              <AnalyticsViewsOverTime daily={result.data.viewsOverTime} />
            )}
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <AnalyticsTopContent rows={result.data.topContent} />
            <AnalyticsAverageEngagement
              engagement={result.data.averageEngagement}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <AnalyticsBreakdown
              title="Traffic Sources"
              description="Default channel grouping (last 30 days)."
              rows={result.data.trafficSources}
              valueLabel="sessions"
              emptyMessage="No traffic source data for this period."
            />
            <AnalyticsBreakdown
              title="Device Breakdown"
              description="Sessions by device category (last 30 days)."
              rows={result.data.devices}
              valueLabel="sessions"
              emptyMessage="No device data for this period."
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <AnalyticsBreakdown
              title="Country Breakdown"
              description="Active users by country (last 30 days, aggregated)."
              rows={result.data.countries}
              valueLabel="users"
              emptyMessage="No country data for this period."
            />
            <AnalyticsShareEngagement
              shareEngagement={result.data.shareEngagement}
            />
          </div>

          <AnalyticsRecentContentPerformance
            recentContent={result.data.recentContentPerformance}
          />
        </>
      )}
    </div>
  );
}
