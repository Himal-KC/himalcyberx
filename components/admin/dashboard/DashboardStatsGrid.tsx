import Link from "next/link";
import type { AdminDashboardStats } from "@/lib/supabase/admin-queries";
import { focusRing } from "@/lib/page-data";

const statCards: Array<{
  key: keyof AdminDashboardStats;
  label: string;
  href: string;
}> = [
  { key: "totalArticles", label: "Total Articles", href: "/admin/articles" },
  {
    key: "publishedArticles",
    label: "Published Articles",
    href: "/admin/articles?status=published",
  },
  {
    key: "draftArticles",
    label: "Draft Articles",
    href: "/admin/articles?status=draft",
  },
  {
    key: "scheduledArticles",
    label: "Scheduled Articles",
    href: "/admin/articles?status=scheduled",
  },
  { key: "labs", label: "Cyber Labs", href: "/admin/labs" },
  { key: "tutorials", label: "Tutorials", href: "/admin/tutorials" },
  { key: "subscribers", label: "Subscribers", href: "/admin/subscribers" },
  { key: "newMessages", label: "New Messages", href: "/admin/messages?status=new" },
];

const statCardClassName = `hcx-panel group block cursor-pointer overflow-hidden rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-hcx-cyan/40 ${focusRing}`;

interface DashboardStatsGridProps {
  stats: AdminDashboardStats;
}

export function DashboardStatsGrid({ stats }: DashboardStatsGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statCards.map((card) => (
        <Link key={card.key} href={card.href} className={statCardClassName}>
          <div className="flex items-start justify-between gap-3">
            <p className="font-tech text-[11px] font-medium uppercase tracking-[0.14em] text-hcx-text-secondary">
              {card.label}
            </p>
            <span
              className="text-hcx-text-secondary/40 transition-colors group-hover:text-hcx-cyan"
              aria-hidden="true"
            >
              ↗
            </span>
          </div>
          <p className="mt-4 text-4xl font-semibold tracking-tight text-hcx-text tabular-nums">
            {stats[card.key]}
          </p>
        </Link>
      ))}
    </div>
  );
}
