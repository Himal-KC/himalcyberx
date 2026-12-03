"use client";

import { useState, type ReactNode } from "react";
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

  return (
    <div className="hcx-admin-theme min-h-screen bg-hcx-bg text-hcx-text lg:bg-[radial-gradient(1200px_600px_at_80%_-10%,rgba(79,227,193,0.10),transparent_60%),radial-gradient(900px_500px_at_-10%_110%,rgba(79,227,193,0.06),transparent_60%),#060607] lg:bg-fixed">
      <div className="flex min-h-screen lg:p-3">
        <div className="hcx-admin-window flex min-w-0 flex-1 lg:rounded-[28px] lg:border lg:border-[rgba(79,227,193,0.22)] lg:bg-[#0b0c0e] lg:shadow-[0_0_0_1px_rgba(255,255,255,0.02),0_0_40px_-10px_rgba(79,227,193,0.25),0_40px_120px_-40px_rgba(0,0,0,0.9)]">
        <aside className="hidden w-64 shrink-0 border-r border-white/[0.06] bg-[#0e0f12] text-white lg:block lg:rounded-l-[28px]">
          <div className="sticky top-3 flex h-[calc(100vh-1.5rem)] flex-col">
            <div className="flex h-16 items-center px-5">
              <Link href="/admin" className={`flex items-center gap-2.5 ${focusRing}`}>
                <HCXLogoIcon className="shrink-0 text-hcx-cyan" />
                <span className="leading-tight">
                  <span className="block text-sm font-semibold tracking-tight text-white">
                    Himal<span className="text-hcx-cyan">CyberX</span>
                  </span>
                  <span className="block font-tech text-[10px] uppercase tracking-[0.16em] text-white/60">
                    Admin console
                  </span>
                </span>
              </Link>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-5">
              <AdminSidebar newMessageCount={newMessageCount} />
            </div>
            <div className="p-3">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-white/80 transition-colors hover:border-hcx-cyan/40 hover:text-white ${focusRing}`}
              >
                View live site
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
          className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-white/10 bg-[#0e0f12] text-white transition-transform duration-200 lg:hidden ${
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
                  <span className="block font-tech text-[10px] uppercase tracking-[0.16em] text-white/60">
                    Admin console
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

        <div className="flex min-w-0 flex-1 flex-col bg-hcx-bg lg:overflow-clip lg:rounded-r-[28px] lg:bg-transparent">
          <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-hcx-bg/85 backdrop-blur-xl lg:bg-[#0b0c0e]/85">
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
                <Link
                  href="/admin/articles/new"
                  className={`hidden items-center gap-1.5 rounded-full bg-hcx-cyan px-4 py-1.5 text-sm font-semibold text-hcx-bg transition-colors hover:bg-white sm:inline-flex ${focusRing}`}
                >
                  <span aria-hidden="true">+</span>
                  New article
                </Link>
              </div>
              <div className="flex min-w-0 items-center gap-3">
                <div className="hidden min-w-0 text-right sm:block">
                  <p className="text-[11px] text-hcx-text-secondary/70">Signed in as</p>
                  <p className="truncate text-sm font-medium text-hcx-text">{userEmail}</p>
                </div>
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hcx-cyan/40 bg-hcx-cyan/10 text-sm font-bold text-hcx-cyan"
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
