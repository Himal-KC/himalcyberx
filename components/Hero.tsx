import Image from "next/image";
import Link from "next/link";
import { MountainRidge } from "@/components/MountainRidge";
import { ArrowRightIcon } from "@/components/icons";
import { intelligenceCoverage } from "@/lib/sample-data";
import { focusRing } from "@/lib/page-data";

const accentDot = {
  red: "bg-hcx-red",
  cyan: "bg-hcx-cyan",
  orange: "bg-hcx-orange",
  green: "bg-hcx-green",
} as const;

const accentRing = {
  red: "border-hcx-red/60",
  cyan: "border-hcx-cyan/60",
  orange: "border-hcx-orange/60",
  green: "border-hcx-green/60",
} as const;

/** Summit positions (percent of the topography image) for each coverage area. */
const summitPositions: Record<string, { left: string; top: string; side?: boolean }> = {
  Ransomware: { left: "21%", top: "38.5%" },
  "Threat Actors": { left: "52%", top: "15.5%", side: true },
  Phishing: { left: "77%", top: "41%" },
  Malware: { left: "37.5%", top: "61.5%" },
};

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
      <div
        className="hcx-panel relative overflow-hidden rounded-2xl"
        aria-hidden="true"
      >
        <div className="relative aspect-[3/2] overflow-hidden">
          <Image
            src="/brand/threat-topography.svg"
            alt=""
            fill
            priority
            unoptimized
            className="object-cover"
          />

          <div className="hcx-scan-beam pointer-events-none absolute inset-x-0 top-0" />

          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-4 sm:p-5">
            <div>
              <p className="font-tech text-[10px] font-medium uppercase tracking-[0.18em] text-hcx-text sm:text-[11px]">
                HCX <span className="text-hcx-cyan">//</span> Threat topography
              </p>
              <p className="mt-1 font-tech text-[10px] text-hcx-text-secondary/70">
                Himalayan range model
              </p>
            </div>
            <div className="text-right">
              <p className="font-tech text-[10px] text-hcx-green sm:text-[11px]">
                27.9881°N 86.9250°E
              </p>
              <p className="mt-1 font-tech text-[10px] text-hcx-text-secondary/70">
                Sagarmatha · 8,849 m
              </p>
            </div>
          </div>

          {intelligenceCoverage.map((item) => {
            const pos = summitPositions[item.label];
            if (!pos) return null;
            const dot = (
              <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
                <span
                  className={`animate-pulse-dot absolute h-4 w-4 rounded-full border ${accentRing[item.accent]}`}
                />
                <span className={`h-2 w-2 rounded-full ${accentDot[item.accent]}`} />
              </span>
            );
            const label = (
              <span className="whitespace-nowrap rounded-md border border-hcx-border bg-hcx-bg/85 px-2 py-0.5 font-tech text-[9px] uppercase tracking-[0.12em] text-hcx-text backdrop-blur-sm sm:text-[10px]">
                {item.label}
              </span>
            );

            if (pos.side) {
              // Label sits to the right of the summit so it never collides with the panel title.
              return (
                <div
                  key={item.label}
                  className="absolute -translate-x-[5px] -translate-y-1/2"
                  style={{ left: pos.left, top: pos.top }}
                >
                  <div className="flex items-center">
                    {dot}
                    <span className="h-px w-4 bg-hcx-text-secondary/40" />
                    {label}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={item.label}
                className="absolute -translate-x-1/2 -translate-y-full"
                style={{ left: pos.left, top: pos.top }}
              >
                <div className="flex flex-col items-center">
                  {label}
                  <span className="h-3 w-px bg-hcx-text-secondary/40" />
                  {dot}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-hcx-border bg-hcx-bg/60 px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {intelligenceCoverage.map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 font-tech text-[10px] uppercase tracking-[0.12em] text-hcx-text-secondary"
              >
                <span className={`h-1.5 w-1.5 rounded-full ${accentDot[item.accent]}`} />
                {item.label}
              </span>
            ))}
          </div>
          <span className="hidden shrink-0 font-tech text-[10px] uppercase tracking-[0.12em] text-hcx-text-secondary/50 sm:inline">
            Coverage map
          </span>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-hcx-border">
      <div className="hcx-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 25% 10%, rgba(157,140,255,0.12), transparent 70%)",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14 lg:px-8 lg:pt-20 lg:pb-24">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-hcx-cyan/25 bg-hcx-cyan/[0.07] px-3 py-1 font-tech text-[11px] font-medium uppercase tracking-[0.14em] text-hcx-cyan">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="animate-pulse-dot absolute inline-flex h-full w-full rounded-full bg-hcx-green" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-hcx-green" />
            </span>
            Independent threat research
          </p>

          <h1 className="mt-6 text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.035em] text-hcx-text sm:text-6xl lg:text-[4.25rem]">
            <span className="block">Decode the digital</span>
            <span className="font-display block italic text-hcx-cyan">
              threat landscape.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-hcx-text-secondary sm:text-lg">
            Independent cybersecurity news, threat intelligence, vulnerability
            analysis and hands-on cyber labs, written for defenders.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-stretch">
            <a
              href="#latest-news"
              className={`group inline-flex items-center justify-center gap-2 rounded-full bg-hcx-cyan px-6 py-3 text-sm font-semibold text-hcx-bg transition-all hover:bg-white hover:shadow-[0_8px_30px_-8px_rgba(157,140,255,0.6)] ${focusRing}`}
            >
              Read the latest research
              <ArrowRightIcon className="shrink-0 transition-transform group-hover:translate-x-0.5" />
            </a>
            <Link
              href="/cyber-lab"
              className={`inline-flex items-center justify-center rounded-full border border-hcx-border bg-white/[0.02] px-6 py-3 text-sm font-semibold text-hcx-text transition-all hover:border-hcx-cyan/40 hover:bg-hcx-cyan/[0.06] ${focusRing}`}
            >
              Explore Cyber Lab
            </Link>
          </div>

          <nav
            aria-label="Popular topics"
            className="mt-10 flex flex-wrap items-center gap-2 border-t border-hcx-border pt-6"
          >
            <span className="mr-1 font-tech text-[11px] uppercase tracking-[0.14em] text-hcx-text-secondary/70">
              Topics
            </span>
            {[
              { label: "Threat intel", href: "/threats" },
              { label: "Vulnerabilities", href: "/vulnerabilities" },
              { label: "Forensics", href: "/forensics" },
              { label: "AI security", href: "/ai-security" },
            ].map((topic) => (
              <Link
                key={topic.href}
                href={topic.href}
                className={`rounded-full border border-hcx-border px-3 py-1 text-xs font-medium text-hcx-text-secondary transition-colors hover:border-hcx-cyan/40 hover:text-hcx-text ${focusRing}`}
              >
                {topic.label}
              </Link>
            ))}
          </nav>
        </div>

        <HeroVisual />
      </div>

      <MountainRidge className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full sm:h-24" />
    </section>
  );
}
