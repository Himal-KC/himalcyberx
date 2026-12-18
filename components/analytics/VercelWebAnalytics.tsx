"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

/**
 * Vercel Web Analytics: cookieless page views, so visitors who ignore the
 * cookie banner are still counted (no personal data, no cookies). Turn it on
 * once in Vercel → Project → Analytics. Admin pages are not counted.
 */
export function VercelWebAnalytics() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return (
    <>
      <Script id="vercel-analytics-queue" strategy="afterInteractive">
        {"window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };"}
      </Script>
      <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
    </>
  );
}
