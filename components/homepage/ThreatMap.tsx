import Link from "next/link";
import { MAP_ARCS, MAP_NODES, WORLD_DOTS_PATH } from "@/components/homepage/world-dots";
import { focusRing } from "@/lib/page-data";

export interface ThreatMapItem {
  tag: "NEWS" | "GUIDE" | "LAB";
  title: string;
  href: string;
}

const TAG_STYLE: Record<ThreatMapItem["tag"], { label: string; color: string }> = {
  NEWS: { label: "LATEST INTEL", color: "#ff4d6d" },
  GUIDE: { label: "NEW GUIDE", color: "#00ff8c" },
  LAB: { label: "NEW LAB", color: "#ffb020" },
};

// Where the headline cards float over the map (percent of the map box).
const CARD_SPOTS = [
  { left: "8%", top: "14%" },
  { left: "58%", top: "6%" },
  { left: "44%", top: "62%" },
  { left: "70%", top: "70%" },
];

/**
 * "The internet never sleeps": dot-matrix world map with animated attack
 * arcs (illustrative) and the newest HimalCyberX headlines popping up over it.
 */
export function ThreatMap({ items }: { items: ThreatMapItem[] }) {
  const cards = items.slice(0, 4);

  return (
    <section
      className="relative overflow-hidden border-b border-hcx-border bg-[#030805] py-16 sm:py-20"
      aria-labelledby="threat-map-heading"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background:radial-gradient(900px_420px_at_50%_60%,rgba(0,255,140,0.08),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-tech text-xs tracking-[0.24em] text-hcx-cyan">// GLOBAL THREAT ACTIVITY</p>
            <h2 id="threat-map-heading" className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-white sm:text-5xl">
              The internet never sleeps.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-hcx-text-secondary sm:text-right">
            Attacks cross borders every second. We track the ones that matter and explain how to stop them.
          </p>
        </div>

        <div className="relative mt-10">
          <svg viewBox="0 0 1000 380" className="h-auto w-full" role="img" aria-label="Illustrative world map with animated attack paths">
            <path d={WORLD_DOTS_PATH} stroke="rgba(0,255,140,0.42)" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <g fill="none" strokeWidth="1.8" strokeLinecap="round">
              {MAP_ARCS.map((arc, index) => (
                <path
                  key={arc.d}
                  d={arc.d}
                  stroke={arc.color}
                  pathLength={1}
                  className="hcx-map-arc"
                  style={{ animationDelay: `${index * 0.6}s`, filter: `drop-shadow(0 0 4px ${arc.color})` }}
                />
              ))}
            </g>
            {MAP_ARCS.map((arc, index) => (
              <circle
                key={`ping-${arc.d}`}
                cx={arc.to[0]}
                cy={arc.to[1]}
                r="3"
                fill="none"
                stroke={arc.color}
                strokeWidth="1.5"
                className="hcx-map-ping"
                style={{ animationDelay: `${index * 0.6 + 1.6}s` }}
              />
            ))}
            {MAP_NODES.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" fill="#e8fff3" />
            ))}
          </svg>

          {/* Headline cards: float over the map on larger screens, list below on phones. */}
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:mt-0 lg:block">
            {cards.map((item, index) => {
              const style = TAG_STYLE[item.tag];
              return (
                <li
                  key={item.href}
                  className="hcx-map-card lg:absolute lg:w-64"
                  style={{
                    ...(CARD_SPOTS[index] ?? {}),
                    animationDelay: `${index * 2.2}s`,
                  }}
                >
                  <Link
                    href={item.href}
                    className={`block border bg-[rgba(5,11,8,0.92)] px-4 py-3 backdrop-blur transition hover:-translate-y-0.5 ${focusRing}`}
                    style={{ borderColor: `${style.color}99`, boxShadow: `0 0 30px -12px ${style.color}` }}
                  >
                    <span className="block font-tech text-[10px] tracking-[0.16em]" style={{ color: style.color }}>
                      ● {style.label}
                    </span>
                    <span className="mt-1.5 line-clamp-2 block text-sm leading-snug text-[#e8fff3]">{item.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="mt-6 font-tech text-[11px] text-hcx-text-secondary/70">
          Attack paths are illustrative · headlines link to real HimalCyberX coverage
        </p>
      </div>
    </section>
  );
}
