"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AdminNavIcon } from "@/components/admin/AdminNavIcon";
import {
  adminNavGroups,
  adminNavItems,
  isAdminNavActive,
} from "@/lib/admin-nav";
import { focusRing } from "@/lib/page-data";

interface AdminSidebarProps {
  onNavigate?: () => void;
  newMessageCount?: number;
}

export function AdminSidebar({
  onNavigate,
  newMessageCount = 0,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin navigation" className="space-y-6">
      {adminNavGroups.map((group) => {
        const items = adminNavItems.filter((item) => item.group === group);
        if (items.length === 0) {
          return null;
        }

        return (
          <div key={group}>
            <p className="mb-2 px-3 font-tech text-[10px] font-medium uppercase tracking-[0.18em] text-hcx-text-secondary/60">
              {group}
            </p>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const active = isAdminNavActive(pathname, item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${focusRing} ${
                        active
                          ? "bg-hcx-cyan/[0.12] text-hcx-text"
                          : "text-hcx-text-secondary hover:bg-white/[0.03] hover:text-hcx-text"
                      }`}
                    >
                      {active && (
                        <span
                          className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-hcx-cyan"
                          aria-hidden="true"
                        />
                      )}
                      <AdminNavIcon
                        href={item.href}
                        className={`shrink-0 ${
                          active
                            ? "text-hcx-cyan"
                            : "text-hcx-text-secondary/70 group-hover:text-hcx-text"
                        }`}
                      />
                      <span className="flex-1">{item.label}</span>
                      {item.href === "/admin/messages" && newMessageCount > 0 && (
                        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-hcx-cyan px-1.5 py-0.5 text-[10px] font-bold text-hcx-bg">
                          {newMessageCount > 99 ? "99+" : newMessageCount}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
