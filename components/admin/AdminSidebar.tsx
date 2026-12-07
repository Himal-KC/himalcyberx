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
            <p className="mb-2 px-3 font-tech text-[10px] font-medium uppercase tracking-[0.18em] text-[#00ff8c]/55">
              {"// "}{group}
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
                      className={`group relative flex items-center gap-3 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${focusRing} ${
                        active
                          ? "border-[#00ff8c]/40 bg-[#00ff8c]/10 text-[#00ff8c] shadow-[inset_3px_0_0_#00ff8c]"
                          : "border-transparent text-[#c9f5df]/75 hover:border-[#00ff8c]/15 hover:bg-[#00ff8c]/[0.05] hover:text-white"
                      }`}
                    >
                      <AdminNavIcon
                        href={item.href}
                        className={`shrink-0 ${
                          active
                            ? "text-[#00ff8c]"
                            : "text-[#8fbfa6]/70 group-hover:text-[#00ff8c]"
                        }`}
                      />
                      <span className="flex-1">{item.label}</span>
                      {item.href === "/admin/messages" && newMessageCount > 0 && (
                        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-hcx-red px-1.5 py-0.5 text-[10px] font-bold text-white">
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
