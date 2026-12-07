"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SearchOverlay } from "@/components/search/SearchOverlay";
import { SubscribeButton } from "@/components/subscribe/SubscribeButton";
import { HeaderAuthNav } from "@/components/auth/HeaderAuthNav";
import { navLinks } from "@/lib/sample-data";
import { CloseIcon, HCXLogoIcon, MenuIcon, SearchIcon } from "@/components/icons";
import { focusRing, iconButtonClass } from "@/lib/page-data";

function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const navLinkBase =
  "relative whitespace-nowrap rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors 2xl:px-2.5 2xl:text-sm";

const navLinkInactive = `${navLinkBase} text-hcx-text/80 hover:text-hcx-cyan`;

const navLinkActive = `${navLinkBase} text-hcx-cyan after:absolute after:bottom-0 after:left-2 after:right-2 after:h-px after:bg-hcx-cyan after:content-[''] 2xl:after:left-2.5 2xl:after:right-2.5`;

/** The main sections: desktop menu and the phone quick-link row. */
const QUICK_LINKS = [
  { label: "News", href: "/news" },
  { label: "Tutorials", href: "/tutorials" },
  { label: "Cyber Lab", href: "/cyber-lab" },
  { label: "About", href: "/about" },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const handleSearchClick = () => {
    setSearchOpen(true);
  };

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-hcx-border/80 bg-hcx-bg/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className={`flex shrink-0 items-center gap-2.5 transition-opacity hover:opacity-90 ${focusRing}`}
            aria-label="HimalCyberX home"
          >
            <HCXLogoIcon className="shrink-0 text-hcx-cyan" />
            <span className="text-[15px] font-bold tracking-tight sm:text-base">
              <span className="text-hcx-text">Himal</span>
              <span className="text-hcx-cyan">Cyber</span>
              <span className="text-hcx-cyan font-extrabold tracking-wide drop-shadow-[0_0_8px_rgba(0,255,140,0.35)]">
                X
              </span>
            </span>
          </Link>

          <nav
            className="hidden min-w-0 flex-1 items-center justify-center gap-2 xl:flex 2xl:gap-4"
            aria-label="Main navigation"
          >
            {QUICK_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={
                  isNavActive(pathname, link.href) ? navLinkActive : navLinkInactive
                }
                aria-current={isNavActive(pathname, link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleSearchClick}
              className={`${iconButtonClass} text-hcx-text-secondary transition-colors hover:bg-hcx-card/80 hover:text-hcx-cyan`}
              aria-label="Search"
            >
              <SearchIcon />
            </button>

            <HeaderAuthNav variant="desktop" />

            <SubscribeButton
              className={`hidden rounded-full bg-hcx-cyan px-4 py-1.5 text-sm font-semibold text-hcx-bg transition-all hover:bg-white hover:shadow-[0_6px_24px_-6px_rgba(0,255,140,0.6)] sm:inline-flex ${focusRing}`}
            >
              Subscribe
            </SubscribeButton>

            <button
              type="button"
              className={`${iconButtonClass} text-hcx-text-secondary transition-colors hover:bg-hcx-card/80 hover:text-hcx-cyan xl:hidden`}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        <nav
          className="border-t border-hcx-border/60 xl:hidden"
          aria-label="Quick links"
        >
          <ul className="mx-auto flex max-w-7xl items-center justify-between gap-1 px-3 py-1.5 sm:justify-start sm:gap-2 sm:px-6">
            {QUICK_LINKS.map((link) => {
              const active = isNavActive(pathname, link.href);
              return (
                <li key={link.href} className="flex-1 sm:flex-none">
                  <Link
                    href={link.href}
                    className={`flex min-h-9 items-center justify-center rounded-full px-3 font-tech text-[12px] tracking-wide transition-colors ${focusRing} ${
                      active
                        ? "bg-hcx-cyan/15 text-hcx-cyan"
                        : "text-hcx-text-secondary hover:bg-hcx-card hover:text-hcx-cyan"
                    }`}
                    aria-current={active ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {mobileOpen && (
          <nav
            id="mobile-navigation"
            className="border-t border-hcx-border/80 bg-hcx-bg-secondary/95 px-4 py-3 backdrop-blur-lg xl:hidden"
            aria-label="Mobile navigation"
          >
            <ul className="flex flex-col gap-0.5">
              {navLinks.map((link) => {
                const active = isNavActive(pathname, link.href);
                return (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className={`block min-h-11 rounded-md px-3 py-2.5 text-sm transition-colors hover:bg-hcx-card ${focusRing} ${
                        active
                          ? "text-hcx-cyan"
                          : "text-hcx-text-secondary hover:text-hcx-cyan"
                      }`}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/search"
                  className={`block min-h-11 rounded-md px-3 py-2.5 text-sm text-hcx-text-secondary transition-colors hover:bg-hcx-card hover:text-hcx-cyan ${focusRing}`}
                  onClick={() => setMobileOpen(false)}
                >
                  Search
                </Link>
              </li>
              <HeaderAuthNav
                variant="mobile"
                onNavigate={() => setMobileOpen(false)}
              />
              <li className="pt-2 sm:hidden">
                <SubscribeButton
                  className={`block w-full rounded-md bg-hcx-cyan px-4 py-2.5 text-center text-sm font-semibold text-hcx-bg ${focusRing}`}
                  onClick={() => setMobileOpen(false)}
                >
                  Subscribe
                </SubscribeButton>
              </li>
            </ul>
          </nav>
        )}
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
