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

function HeroVisual() {
  return (
    <div className="relative w-full max-w-lg mx-auto lg:max-w-none">
      <div
        className="hcx-panel relative overflow-hidden rounded-2xl"
        aria-hidden="true"
      >
        <div className="relative aspect-[4/3] sm:aspect-[5/4]">
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage: `
                linear-gradient(rgba(157,140,255,0.06) 1px, transparent 1px),
                linear-gradient(90deg, rgba(157,140,255,0.06) 1px, transparent 1px)
              `,
              backgroundSize: "28px 28px",
            }}
          />

          <div className="absolute left-4 top-4 z-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-hcx-text-secondary">
              HCX Threat Research
            </p>
          </div>

          <div className="absolute right-4 top-4 z-10 text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-hcx-green">
              Visual Intelligence
            </p>
            <p className="mt-0.5 text-[9px] font-medium uppercase tracking-wider text-hcx-text-secondary/70">
              Research visualization
            </p>
          </div>

          <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 400 320"
            fill="none"
          >
            <circle
              cx="200"
              cy="160"
              r="110"
              stroke="rgba(157,140,255,0.12)"
              strokeWidth="1"
            />
            <circle
              cx="200"
              cy="160"
              r="75"
              stroke="rgba(157,140,255,0.08)"
              strokeWidth="1"
            />
            <circle
              cx="200"
              cy="160"
              r="40"
              stroke="rgba(157,140,255,0.15)"
              strokeWidth="1"
            />

            <line
              x1="200"
              y1="50"
              x2="200"
              y2="270"
              stroke="rgba(157,140,255,0.06)"
            />
            <line
              x1="90"
              y1="160"
              x2="310"
              y2="160"
              stroke="rgba(157,140,255,0.06)"
            />
            <line
              x1="122"
              y1="82"
              x2="278"
              y2="238"
              stroke="rgba(157,140,255,0.04)"
            />
            <line
              x1="278"
              y1="82"
              x2="122"
              y2="238"
              stroke="rgba(157,140,255,0.04)"
            />

            <g className="animate-radar-sweep" style={{ transformOrigin: "200px 160px" }}>
              <path
                d="M200 160 L200 50 A110 110 0 0 1 277.8 97.2 Z"
                fill="rgba(157,140,255,0.06)"
              />
              <line
                x1="200"
                y1="160"
                x2="200"
                y2="50"
                stroke="rgba(157,140,255,0.35)"
                strokeWidth="1"
              />
            </g>

            <circle cx="200" cy="160" r="5" fill="#9D8CFF" opacity="0.9" />
            <circle cx="200" cy="50" r="3.5" fill="#4FE3C1" opacity="0.85" />
            <circle cx="310" cy="160" r="3.5" fill="#9D8CFF" opacity="0.75" />
            <circle cx="200" cy="270" r="3.5" fill="#4FE3C1" opacity="0.65" />
            <circle cx="90" cy="160" r="3.5" fill="#9D8CFF" opacity="0.7" />
            <circle cx="122" cy="82" r="2.5" fill="#A9A3C7" opacity="0.55" />
            <circle cx="278" cy="82" r="2.5" fill="#A9A3C7" opacity="0.5" />
            <circle cx="278" cy="238" r="2.5" fill="#A9A3C7" opacity="0.5" />
            <circle cx="122" cy="238" r="2.5" fill="#A9A3C7" opacity="0.45" />
            <circle cx="248" cy="98" r="2" fill="#FF3B5C" opacity="0.7" />
            <circle cx="155" cy="215" r="2" fill="#FFB020" opacity="0.65" />
            <circle cx="265" cy="195" r="2" fill="#4FE3C1" opacity="0.55" />

            <line
              x1="200"
              y1="160"
              x2="200"
              y2="50"
              stroke="rgba(157,140,255,0.25)"
              strokeWidth="0.75"
            />
            <line
              x1="200"
              y1="160"
              x2="310"
              y2="160"
              stroke="rgba(157,140,255,0.2)"
              strokeWidth="0.75"
            />
            <line
              x1="200"
              y1="160"
              x2="248"
              y2="98"
              stroke="rgba(255,59,92,0.25)"
              strokeWidth="0.75"
            />
            <line
              x1="200"
              y1="160"
              x2="155"
              y2="215"
              stroke="rgba(255,176,32,0.2)"
              strokeWidth="0.75"
            />
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-hcx-border bg-hcx-bg/70 p-3 backdrop-blur-sm sm:grid-cols-4 sm:gap-3 sm:p-4">
          {intelligenceCoverage.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-hcx-border bg-hcx-card/80 px-2 py-2.5 text-center sm:px-3"
            >
              <span
                className={`mx-auto mb-2 block h-1.5 w-1.5 rounded-full ${accentDot[item.accent]}`}
                aria-hidden="true"
              />
              <p className="text-[9px] font-semibold uppercase tracking-wider text-hcx-text-secondary sm:text-[10px]">
                {item.label}
              </p>
            </div>
          ))}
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
