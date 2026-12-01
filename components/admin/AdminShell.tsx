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
    <div className="min-h-screen bg-hcx-bg text-hcx-text">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-hcx-border bg-hcx-bg-secondary/60 lg:block">
          <div className="sticky top-0 flex h-screen flex-col">
            <div className="flex h-16 items-center border-b border-hcx-border px-5">
              <Link href="/admin" className={`flex items-center gap-2.5 ${focusRing}`}>
                <HCXLogoIcon className="shrink-0 text-hcx-cyan" />
                <span className="leading-tight">
                  <span className="block text-sm font-semibold tracking-tight text-hcx-text">
                    Himal<span className="text-hcx-cyan">CyberX</span>
                  </span>
                  <span className="block font-tech text-[10px] uppercase tracking-[0.16em] text-hcx-text-secondary/70">
                    Admin console
                  </span>
                </span>
              </Link>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-5">
              <AdminSidebar newMessageCount={newMessageCount} />
            </div>
            <div className="border-t border-hcx-border p-3">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between rounded-lg border border-hcx-border px-3 py-2 text-xs font-medium text-hcx-text-secondary transition-colors hover:border-hcx-cyan/40 hover:text-hcx-text ${focusRing}`}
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
          className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-hcx-border bg-hcx-bg-secondary transition-transform duration-200 lg:hidden ${
            mobileNavOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          aria-hidden={!mobileNavOpen}
        >
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-between border-b border-hcx-border px-4">
              <Link href="/admin" className={`flex items-center gap-2.5 ${focusRing}`}>
                <HCXLogoIcon className="shrink-0 text-hcx-cyan" />
                <span className="leading-tight">
                  <span className="block text-sm font-semibold tracking-tight text-hcx-text">
                    Himal<span className="text-hcx-cyan">CyberX</span>
                  </span>
                  <span className="block font-tech text-[10px] uppercase tracking-[0.16em] text-hcx-text-secondary/70">
                    Admin console
                  </span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className={`rounded-md p-2 text-hcx-text-secondary hover:text-hcx-text ${focusRing}`}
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
          <header className="sticky top-0 z-30 border-b border-hcx-border bg-hcx-bg/90 backdrop-blur-lg">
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

          <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10">{children}</main>
        </div>
      </div>
    </div>
  );
}
