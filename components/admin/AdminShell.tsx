"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { CloseIcon, HCXLogoIcon, MenuIcon } from "@/components/icons";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { focusRing } from "@/lib/page-data";

interface AdminShellProps {
  children: ReactNode;
  userEmail: string;
  newMessageCount?: number;
}

export function AdminShell({
  children,
  userEmail,
  newMessageCount = 0,
}: AdminShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const pathname = usePathname();
  const [clock, setClock] = useState("--:--:--");
  useEffect(() => {
    const tick = () =>
      setClock(new Date().toLocaleTimeString("en-AU", { timeZone: "Australia/Sydney", hour12: false }));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  const path = (pathname ?? "/admin").replace(/^\/admin\/?/, "").replace(/\/[0-9a-f-]{20,}/g, "/…") || "overview";
  const user = userEmail.split("@")[0] || "admin";

  return (
    <div className="hcx-admin-theme hcx-admin-grid min-h-screen text-hcx-text lg:bg-fixed">
      <div className="flex min-h-screen">
        <div className="hcx-admin-window flex min-w-0 flex-1">
        <aside className="hidden w-64 shrink-0 border-r border-[#00ff8c]/15 bg-[#020604]/95 text-white lg:block">
          <div className="sticky top-0 flex h-screen flex-col">
            <div className="flex h-16 items-center border-b border-[#00ff8c]/15 px-5">
              <Link href="/admin" className={`flex items-center gap-2.5 ${focusRing}`}>
                <HCXLogoIcon className="shrink-0 text-hcx-cyan" />
                <span className="leading-tight">
                  <span className="block text-sm font-semibold tracking-tight text-white">
                    Himal<span className="text-hcx-cyan">CyberX</span>
                  </span>
                  <span className="block font-tech text-[10px] uppercase tracking-[0.16em] text-[#00ff8c]/70">
                    SOC console // v2
                  </span>
                </span>
              </Link>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-5">
              <AdminSidebar newMessageCount={newMessageCount} />
            </div>
            <div className="space-y-2 border-t border-[#00ff8c]/15 p-3">
              <div className="rounded-md border border-[#00ff8c]/15 bg-[#00ff8c]/[0.04] px-3 py-2 font-tech text-[10px] leading-relaxed text-[#8fbfa6]">
                <p className="flex items-center gap-2 text-[#00ff8c]">
                  <span className="hcx-blink h-1.5 w-1.5 rounded-full bg-[#00ff8c] shadow-[0_0_8px_#00ff8c]" aria-hidden="true" />
                  SYSTEMS NOMINAL
                </p>
                <p className="mt-1">SYD {clock}</p>
              </div>
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between rounded-md border border-[#00ff8c]/25 px-3 py-2 font-tech text-[11px] text-[#00ff8c] transition-colors hover:bg-[#00ff8c]/10 ${focusRing}`}
              >
                &gt; open_live_site
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </aside>

        {mobileNavOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            aria-hidden="true"
            onClick={() => setMobileNavOpen(false)}
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-[#00ff8c]/20 bg-[#020604] text-white transition-transform duration-200 lg:hidden ${
            mobileNavOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          aria-hidden={!mobileNavOpen}
        >
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-between px-4">
              <Link href="/admin" className={`flex items-center gap-2.5 ${focusRing}`}>
                <HCXLogoIcon className="shrink-0 text-hcx-cyan" />
                <span className="leading-tight">
                  <span className="block text-sm font-semibold tracking-tight text-white">
                    Himal<span className="text-hcx-cyan">CyberX</span>
                  </span>
                  <span className="block font-tech text-[10px] uppercase tracking-[0.16em] text-[#00ff8c]/70">
                    SOC console // v2
                  </span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className={`rounded-md p-2 text-white/70 hover:text-white ${focusRing}`}
                aria-label="Close navigation menu"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              <AdminSidebar
                onNavigate={() => setMobileNavOpen(false)}
                newMessageCount={newMessageCount}
              />
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-[#00ff8c]/15 bg-[#030805]/90 backdrop-blur-xl">
            <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  className={`rounded-md p-2 text-hcx-text-secondary hover:text-hcx-text lg:hidden ${focusRing}`}
                  aria-label="Open navigation menu"
                  aria-expanded={mobileNavOpen}
                >
                  <MenuIcon className="h-5 w-5" />
                </button>
                <p className="hidden min-w-0 truncate font-tech text-[12px] text-[#8fbfa6] md:block">
                  <span className="text-[#00ff8c]">{user}@hcx</span>:<span className="text-[#4FE3C1]">~/{path}</span>$
                  <span className="hcx-blink ml-1 text-[#00ff8c]" aria-hidden="true">▋</span>
                </p>
                <Link
                  href="/admin/articles/new"
                  className={`hidden items-center gap-1.5 rounded-md border border-[#00ff8c]/50 px-3 py-1.5 font-tech text-[12px] text-[#00ff8c] transition-colors hover:bg-[#00ff8c]/10 sm:inline-flex md:hidden lg:inline-flex ${focusRing}`}
                >
                  + new_article
                </Link>
              </div>
              <div className="flex min-w-0 items-center gap-3">
                <span className="hidden items-center gap-2 rounded-md border border-[#00ff8c]/20 px-2.5 py-1 font-tech text-[10px] tracking-[0.14em] text-[#00ff8c] xl:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00ff8c] shadow-[0_0_8px_#00ff8c]" aria-hidden="true" />
                  SESSION SECURE · TLS
                </span>
                <div className="hidden min-w-0 text-right sm:block">
                  <p className="font-tech text-[10px] uppercase tracking-[0.14em] text-hcx-text-secondary/70">operator</p>
                  <p className="truncate text-sm font-medium text-hcx-text">{userEmail}</p>
                </div>
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#00ff8c]/40 bg-[#00ff8c]/10 font-tech text-sm font-bold text-[#00ff8c]"
                  aria-hidden="true"
                >
                  {userEmail.trim().charAt(0).toUpperCase() || "A"}
                </span>
                <AdminSignOutButton />
              </div>
            </div>
          </header>

          <main className="hcx-admin-main flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">{children}</main>
        </div>
        </div>
      </div>
    </div>
  );
}
