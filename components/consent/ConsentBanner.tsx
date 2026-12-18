"use client";

import Link from "next/link";
import { useConsent } from "@/components/consent/ConsentProvider";
import { focusRing } from "@/lib/page-data";

const buttonPrimaryClass = `inline-flex min-h-11 flex-1 items-center justify-center bg-hcx-cyan px-4 py-2 font-tech text-[13px] font-bold text-[#001a0d] shadow-[0_0_24px_-6px_rgba(0,255,140,0.8)] transition-colors hover:bg-white sm:flex-none ${focusRing}`;

const buttonSecondaryClass = `inline-flex min-h-11 flex-1 items-center justify-center border border-hcx-cyan/60 px-4 py-2 font-tech text-[13px] text-hcx-cyan transition-colors hover:bg-hcx-cyan/10 sm:flex-none ${focusRing}`;

export function ConsentBanner() {
  const { bannerVisible, acceptAnalytics, rejectNonEssential, openPreferences } =
    useConsent();

  if (!bannerVisible) {
    return null;
  }

  return (
    <section
      aria-label="Cookie consent"
      className="hcx-consent-in fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl border border-hcx-cyan/45 bg-[rgba(2,8,5,0.96)] shadow-[0_0_60px_-18px_rgba(0,255,140,0.55)] backdrop-blur-md sm:inset-x-6 sm:bottom-6"
    >
      <div className="flex items-center justify-between border-b border-hcx-cyan/20 px-4 py-2 font-tech text-[11px] text-hcx-text-secondary">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#ff4d6d]" aria-hidden="true" />
          <span className="h-2 w-2 rounded-full bg-[#ffb020]" aria-hidden="true" />
          <span className="h-2 w-2 rounded-full bg-hcx-cyan" aria-hidden="true" />
          <span className="ml-1">privacy.sh</span>
        </span>
        <span className="text-hcx-cyan">awaiting input<span className="hcx-blink" aria-hidden="true">_</span></span>
      </div>
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
        <div className="flex-1">
          <p className="font-tech text-[13px] text-hcx-cyan">&gt; cookie_check --analytics</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-hcx-text-secondary">
            Optional Google Analytics cookies help us see which pages help readers, and only load if you
            allow them. Basic visit counts use no cookies.{" "}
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
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={rejectNonEssential} className={buttonSecondaryClass}>
            [ reject ]
          </button>
          <button type="button" onClick={acceptAnalytics} className={buttonPrimaryClass}>
            [ accept ]
          </button>
        </div>
      </div>
    </section>
  );
}
