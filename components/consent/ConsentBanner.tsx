"use client";

import Link from "next/link";
import { useConsent } from "@/components/consent/ConsentProvider";
import { focusRing } from "@/lib/page-data";

const buttonPrimaryClass = `inline-flex min-h-10 flex-1 items-center justify-center rounded-full bg-hcx-cyan px-4 py-2 text-sm font-semibold text-hcx-bg transition-colors hover:bg-white sm:flex-none ${focusRing}`;

const buttonSecondaryClass = `inline-flex min-h-10 flex-1 items-center justify-center rounded-full border border-hcx-border bg-hcx-card px-4 py-2 text-sm font-semibold text-hcx-text transition-colors hover:border-hcx-cyan/40 sm:flex-none ${focusRing}`;

export function ConsentBanner() {
  const { bannerVisible, acceptAnalytics, rejectNonEssential, openPreferences } =
    useConsent();

  if (!bannerVisible) {
    return null;
  }

  return (
    <section
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl border border-hcx-border bg-hcx-bg-secondary/95 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] backdrop-blur-md sm:inset-x-6 sm:bottom-6"
    >
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
        <p className="flex-1 text-[13px] leading-relaxed text-hcx-text-secondary">
          <span className="font-semibold text-hcx-text">Privacy choices.</span>{" "}
          Optional Google Analytics helps us see how pages are used.{" "}
          <Link href="/privacy" className={`text-hcx-cyan hover:underline ${focusRing}`}>
            Privacy Policy
          </Link>{" "}
          ·{" "}
          <button
            type="button"
            onClick={openPreferences}
            className={`text-hcx-cyan hover:underline ${focusRing}`}
          >
            Manage preferences
          </button>
        </p>

        <div className="flex gap-2">
          <button type="button" onClick={rejectNonEssential} className={buttonSecondaryClass}>
            Reject non-essential
          </button>
          <button type="button" onClick={acceptAnalytics} className={buttonPrimaryClass}>
            Accept analytics
          </button>
        </div>
      </div>
    </section>
  );
}
