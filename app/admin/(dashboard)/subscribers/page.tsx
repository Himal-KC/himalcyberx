import type { Metadata } from "next";
import { AdminHero, AdminStatGrid } from "@/components/admin/ui/AdminUi";
import { countSince, weeklyCounts } from "@/lib/admin/trends";
import { Suspense } from "react";
import { SubscribersListFilters } from "@/components/admin/subscribers/SubscribersListFilters";
import { SubscribersTable } from "@/components/admin/subscribers/SubscribersTable";
import {
  applySubscriberListFilters,
  getSubscriberSourceOptions,
  getSubscriberSummaryCounts,
  parseSubscriberListFilters,
  subscriberListFiltersAreActive,
} from "@/lib/admin/subscriber-list";
import { getAdminSubscribers } from "@/lib/supabase/admin-subscribers";

export const metadata: Metadata = {
  title: "Subscribers | HCX Admin",
  robots: { index: false, follow: false },
};

interface AdminSubscribersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminSubscribersPage({
  searchParams,
}: AdminSubscribersPageProps) {
  const params = await searchParams;
  const filters = parseSubscriberListFilters(params);
  const subscribers = await getAdminSubscribers();
  const filteredSubscribers = applySubscriberListFilters(subscribers, filters);
  const stats = getSubscriberSummaryCounts(subscribers);
  const sources = getSubscriberSourceOptions(subscribers);

  return (
    <div>
      <AdminHero
        eyebrow="Audience"
        title="Subscribers"
        accent="community."
        description="Newsletter readers, where they signed up, and their subscription status."
      />

      <AdminStatGrid
        stats={[
          {
            label: "Active subscribers",
            value: stats.active,
            note: `${countSince(subscribers.map((subscriber) => subscriber.subscribed_at), 30)} joined in the last 30 days`,
            spark: weeklyCounts(subscribers.map((subscriber) => subscriber.subscribed_at)),
            highlight: true,
          },
          {
            label: "New this week",
            value: countSince(subscribers.map((subscriber) => subscriber.subscribed_at), 7),
            note: "Last 7 days",
            spark: weeklyCounts(subscribers.map((subscriber) => subscriber.subscribed_at)),
            color: "#00ff8c",
          },
          {
            label: "Unsubscribed",
            value: stats.unsubscribed,
            note: `${countSince(subscribers.map((subscriber) => subscriber.unsubscribed_at), 30)} in the last 30 days`,
            color: "#ff3b5c",
          },
          {
            label: "Retention",
            value: stats.total > 0 ? `${Math.round((stats.active / stats.total) * 100)}%` : "—",
            note: "Still subscribed",
          },
        ]}
      />

      <div className="mb-6">
        <Suspense fallback={null}>
          <SubscribersListFilters
            filters={filters}
            sources={sources}
            canExport={filteredSubscribers.length > 0}
          />
        </Suspense>
      </div>

      <SubscribersTable
        subscribers={filteredSubscribers}
        totalCount={subscribers.length}
        stats={stats}
        filters={filters}
        hasActiveFilters={subscriberListFiltersAreActive(filters)}
      />
    </div>
  );
}
