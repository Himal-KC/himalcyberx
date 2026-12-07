"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { CodeRain } from "@/components/hero/CodeRain";
import { focusRing } from "@/lib/page-data";

export interface TerminalFeedItem {
  tag: "NEWS" | "GUIDE" | "LAB";
  title: string;
  href: string;
}

const ASCII_LOGO = [
  " _   _ ___ __  __    _    _      ______   ______  _____ ______  __",
  "| | | |_ _|  \\/  |  / \\  | |    / ___\\ \\ / / __ )| ____|  _ \\ \\/ /",
  "| |_| || || |\\/| | / _ \\ | |   | |    \\ V /|  _ \\|  _| | |_) \\  / ",
  "|  _  || || |  | |/ ___ \\| |___| |___  | | | |_) | |___|  _ <|  \\ ",
  "|_| |_|___|_|  |_/_/   \\_\\_____|\\____| |_| |____/|_____|_| \\_\\/_/\\_\\",
].join("\n");

const BOOT_LINES = [
  { text: "establishing link to threat-intel node", status: "OK" },
  { text: "pulling CISA KEV + NVD feeds", status: "OK" },
  { text: "verifying sources + fact-check signatures", status: "OK" },
  { text: "decrypting today's briefing", status: "" },
];

const HEADLINE = ["Every breach starts", "with one small mistake."] as const;
const SCRAMBLE = "!<>-_\\/[]{}=+*^?#01";

/** Decrypts the headline letter by letter once `start` is true. */
function useDecrypt(lines: readonly string[], start: boolean, animate: boolean | null) {
  const [tick, setTick] = useState(-1);
  useEffect(() => {
    if (animate === false) {
      setTick(Number.MAX_SAFE_INTEGER);
      return;
    }
    if (!start) return;
    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      setTick(frame);
      if (frame > 90) window.clearInterval(id);
    }, 32);
    return () => window.clearInterval(id);
  }, [start, animate]);

  // Server render / no JS / reduced motion: the real text.
  if (tick < 0 && animate !== true) return lines;
  const step = Math.max(tick, 0);
  let offset = 0;
  return lines.map((line) => {
    const out = line
      .split("")
      .map((char, index) => {
        if (char === " ") return " ";
        const position = offset + index;
        return step * 0.75 > position ? char : SCRAMBLE[(position * 13 + step * 7) % SCRAMBLE.length];
      })
      .join("");
    offset += line.length;
    return out;
  });
}

const TAG_COLOR: Record<TerminalFeedItem["tag"], string> = {
  NEWS: "text-[#ff4d6d]",
  GUIDE: "text-[#9D8CFF]",
  LAB: "text-[#00ff8c]",
};

/** mode null = not decided yet (first paint), false = show instantly, true = type. */
function useTyping(lines: string[], mode: boolean | null) {
  const [typed, setTyped] = useState<string[]>(() => lines.map(() => ""));
  useEffect(() => {
    if (mode === null) return;
    if (!mode) {
      setTyped(lines);
      return;
    }
    setTyped(lines.map(() => ""));
    let line = 0;
    let char = 0;
    let timer = 0;
    const tick = () => {
      if (line >= lines.length) return;
      char += 1;
      // Capture the values now: the state updater runs later.
      const lineIndex = line;
      const text = lines[lineIndex].slice(0, char);
      setTyped((current) => current.map((value, index) => (index === lineIndex ? text : value)));
      if (char >= lines[lineIndex].length) {
        line += 1;
        char = 0;
        timer = window.setTimeout(tick, 260);
      } else {
        timer = window.setTimeout(tick, 16 + Math.random() * 22);
      }
    };
    timer = window.setTimeout(tick, 400);
    // Safety net: never leave the terminal half-typed.
    const fallback = window.setTimeout(() => {
      line = lines.length;
      setTyped(lines);
    }, 9000);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(fallback);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per mode
  }, [mode]);
  return typed;
}

function useClock() {
  const [now, setNow] = useState<string>("--:--:--");
  useEffect(() => {
    const format = () =>
      new Date().toLocaleTimeString("en-AU", { timeZone: "Australia/Sydney", hour12: false });
    setNow(format());
    const id = window.setInterval(() => setNow(format()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/** Homepage hero: digital rain behind a CRT-style secure terminal. */
export function TerminalHero({ feed }: { feed: TerminalFeedItem[] }) {
  const [motion, setMotion] = useState<boolean | null>(null);
  const [booted, setBooted] = useState(false);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [heroTop, setHeroTop] = useState<number | null>(null);
  const clock = useClock();

  // The hero fills the rest of the first screen below the header.
  useEffect(() => {
    const measure = () => {
      const node = sectionRef.current;
      if (node) setHeroTop(node.getBoundingClientRect().top + window.scrollY);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMotion(!reduced);
    if (reduced) setBooted(true);
  }, []);

  const typed = useTyping(
    BOOT_LINES.map((line) => line.text),
    motion,
  );
  const bootDone = typed[BOOT_LINES.length - 1]?.length === BOOT_LINES[BOOT_LINES.length - 1].text.length;

  useEffect(() => {
    if (!bootDone) return;
    const id = window.setTimeout(() => setBooted(true), motion ? 1400 : 0);

    return () => window.clearTimeout(id);
  }, [bootDone, motion]);

  // After "ACCESS GRANTED" shows, the boot log gives way to the headline.
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    if (!booted) return;
    const id = window.setTimeout(() => setRevealed(true), motion ? 900 : 0);
    return () => window.clearTimeout(id);
  }, [booted, motion]);

  const decrypted = useDecrypt(HEADLINE, revealed, motion);

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const node = spotlightRef.current;
    if (!node) return;
    const rect = event.currentTarget.getBoundingClientRect();
    node.style.setProperty("--x", `${event.clientX - rect.left}px`);
    node.style.setProperty("--y", `${event.clientY - rect.top}px`);
  };

  const ticker = feed.length > 0 ? [...feed, ...feed] : [];

  return (
    <section
      ref={sectionRef}
      onPointerMove={onPointerMove}
      style={heroTop !== null ? { minHeight: `calc(100svh - ${Math.round(heroTop)}px)` } : undefined}
      className="relative isolate flex min-h-[calc(100svh-7rem)] flex-col overflow-hidden border-b border-[#00ff8c]/15 bg-black text-[#d6ffe9]"
      aria-labelledby="hero-heading"
    >
      <CodeRain className="absolute inset-0 h-full w-full opacity-60" />
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background:radial-gradient(420px_circle_at_var(--x,50%)_var(--y,40%),rgba(0,255,140,0.10),transparent_70%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background:radial-gradient(ellipse_70%_60%_at_50%_45%,rgba(0,0,0,0.9),rgba(0,0,0,0.55)_65%,rgba(0,0,0,0.15))]" />
      <div aria-hidden="true" className="hcx-crt-lines pointer-events-none absolute inset-0" />

      <div className="relative mx-auto my-auto w-full max-w-6xl px-4 pt-4 pb-16 sm:px-6 sm:pt-6 lg:px-8 lg:pt-6 lg:pb-[4.5rem]">
        {/* status strip */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 font-tech text-[11px] tracking-[0.14em] text-[#6fbf97]">
          <span className="text-[#00ff8c]">root@himalcyberx:~#</span>
          <span className="hidden sm:inline">SYD {clock} AEST</span>
          <span className="inline-flex items-center gap-2 text-[#00ff8c]">
            <span className="hcx-blink h-2 w-2 rounded-full bg-[#00ff8c] shadow-[0_0_10px_#00ff8c]" aria-hidden="true" />
            FEED ONLINE
          </span>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_15rem]">
          {/* terminal */}
          <div className="hcx-crt relative border border-[#00ff8c]/45 bg-[rgba(0,10,5,0.86)] shadow-[0_0_80px_-20px_rgba(0,255,140,0.55),inset_0_0_60px_-30px_rgba(0,255,140,0.5)] backdrop-blur-[2px]">
            <span aria-hidden="true" className="absolute -left-px -top-px h-5 w-5 border-l-2 border-t-2 border-[#00ff8c]" />
            <span aria-hidden="true" className="absolute -right-px -top-px h-5 w-5 border-r-2 border-t-2 border-[#00ff8c]" />
            <span aria-hidden="true" className="absolute -bottom-px -left-px h-5 w-5 border-b-2 border-l-2 border-[#00ff8c]" />
            <span aria-hidden="true" className="absolute -bottom-px -right-px h-5 w-5 border-b-2 border-r-2 border-[#00ff8c]" />

            <div className="flex items-center justify-between gap-3 border-b border-[#00ff8c]/25 px-4 py-2.5 font-tech text-[11px] text-[#6fbf97]">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff4d6d]" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#ffb020]" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#00ff8c]" aria-hidden="true" />
                <span className="ml-2">/dev/tty1 · secure shell</span>
              </span>
              <span className="hidden sm:inline">SESSION ENCRYPTED · AES-256</span>
            </div>

            <div className="px-5 py-5 sm:px-8 sm:py-6">
              <pre
                aria-hidden="true"
                className="hcx-logo-glow hidden overflow-hidden font-tech text-[10px] leading-[1.1] text-[#00ff8c] md:block lg:text-[12px] [@media(max-height:760px)]:lg:text-[10px]"
              >
                {ASCII_LOGO}
              </pre>
              <p aria-hidden="true" className="font-tech text-xl font-bold tracking-[0.2em] text-[#00ff8c] md:hidden">
                HIMALCYBERX
              </p>

              {/* The boot log plays in the same space the headline then takes, so the card never changes size. */}
              <div className="mt-4 grid">
              <div
                  aria-hidden="true"
                  className={`space-y-0.5 self-start font-tech text-[12px] leading-6 text-[#6fbf97] transition-opacity duration-500 [grid-area:1/1] sm:text-[13px] ${
                    motion === true && !revealed ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                >
                {BOOT_LINES.map((line, index) => {
                  const text = typed[index] ?? "";
                  const complete = text.length === line.text.length;
                  return (
                    <p key={line.text} className={text.length === 0 ? "invisible" : ""}>
                      &gt; {text}
                      {complete && line.status ? (
                        <span className="text-[#00ff8c]"> {".".repeat(Math.max(2, 44 - line.text.length))} {line.status}</span>
                      ) : null}
                      {!complete && text.length > 0 ? <span className="hcx-blink text-[#00ff8c]">▋</span> : null}
                    </p>
                  );
                })}
                <div className="mt-2 h-2.5 border border-[#00ff8c]/50">
                  <div
                    className={`h-full bg-[#00ff8c] shadow-[0_0_14px_#00ff8c] transition-[width] duration-[1300ms] ease-out ${bootDone ? "w-full" : "w-0"}`}
                  />
                </div>
                <p
                  className={`pt-2 font-bold tracking-[0.3em] text-[#00ff8c] transition-opacity duration-300 ${booted ? "hcx-glitch opacity-100" : "opacity-0"}`}
                  data-text="ACCESS GRANTED"
                >
                  ACCESS GRANTED
                </p>
              </div>

                <div
                  className={`[grid-area:1/1] transition-opacity duration-500 ${
                    motion === true && !revealed ? "opacity-0" : "opacity-100"
                  }`}
                >
              <h1
                id="hero-heading"
                className="text-[2rem] font-semibold leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.4rem] [@media(min-height:900px)]:lg:text-[3.8rem]"
              >
                <span className="sr-only">{HEADLINE[0]} {HEADLINE[1]}</span>
                <span aria-hidden="true" className="block">
                  {decrypted[0]}
                </span>
                <span
                  aria-hidden="true"
                  className="block text-[#00ff8c] [text-shadow:0_0_30px_rgba(0,255,140,0.45)]"
                >
                  {decrypted[1]}
                </span>
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#d6ffe9] sm:text-xl">
                Learn how attackers think, so the mistake is never yours.
              </p>
              <p className="mt-2 hidden max-w-2xl font-tech text-[12px] leading-relaxed text-[#6fbf97] sm:block sm:text-[13px]">
                News, exploit breakdowns and hands-on labs, fact-checked against CISA, NVD and vendor advisories.
              </p>

              <div className="mt-5 flex gap-3">
                <a
                  href="#latest-news"
                  className={`group inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap bg-[#00ff8c] px-3 py-3.5 sm:flex-none sm:px-6 font-tech text-sm font-bold text-[#001a0d] shadow-[0_0_30px_-6px_rgba(0,255,140,0.8)] transition hover:bg-white ${focusRing}`}
                >
                  &gt; read_briefing
                </a>
                <Link
                  href="/cyber-lab"
                  className={`inline-flex flex-1 items-center justify-center gap-1 whitespace-nowrap border border-[#00ff8c] px-3 py-3.5 sm:flex-none sm:px-6 font-tech text-sm text-[#00ff8c] transition hover:bg-[#00ff8c]/10 ${focusRing}`}
                >
                  &gt; enter_lab<span className="hcx-blink" aria-hidden="true">_</span>
                </Link>
              </div>
                </div>
              </div>
            </div>
          </div>

          {/* side panel: live feed + meters */}
          <aside className="hidden flex-col gap-4 font-tech text-[11px] lg:flex" aria-label="Latest from HimalCyberX">
            <div className="border border-[#00ff8c]/30 bg-[rgba(0,10,5,0.8)] p-4">
              <p className="tracking-[0.18em] text-[#6fbf97]">LIVE FEED</p>
              <ul className="mt-3 space-y-3">
                {feed.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={`group block ${focusRing}`}>
                      <span className={`tracking-[0.14em] ${TAG_COLOR[item.tag]}`}>[{item.tag}]</span>
                      <span className="mt-1 line-clamp-2 block font-sans text-[13px] leading-snug text-[#d6ffe9] group-hover:text-[#00ff8c]">
                        {item.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div aria-hidden="true" className="hidden border border-[#00ff8c]/30 bg-[rgba(0,10,5,0.8)] p-4 [@media(min-height:900px)]:lg:block">
              <p className="tracking-[0.18em] text-[#6fbf97]">SYS MONITOR</p>
              {["FEED SYNC", "DECRYPT", "SCAN"].map((label, index) => (
                <div key={label} className="mt-3">
                  <div className="flex justify-between text-[#6fbf97]">
                    <span>{label}</span>
                    <span className="text-[#00ff8c]">ACTIVE</span>
                  </div>
                  <div className="mt-1 h-1.5 bg-[#00ff8c]/10">
                    <div className="hcx-meter h-full bg-[#00ff8c]" style={{ animationDelay: `${index * -0.9}s` }} />
                  </div>
                </div>
              ))}
              <p className="mt-4 break-all text-[10px] leading-relaxed text-[#2f7d57]">
                0x53 0x45 0x43 0x55 0x52 0x45 0x2D 0x48 0x43 0x58
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* ticker */}
      {ticker.length > 0 ? (
        <div className="absolute inset-x-0 bottom-0 flex h-11 items-center overflow-hidden border-t border-[#00ff8c]/25 bg-black/85 font-tech text-[12px]">
          <span className="relative z-10 flex h-full flex-none items-center bg-[#00ff8c] px-4 font-bold tracking-[0.14em] text-[#001a0d] shadow-[8px_0_16px_rgba(0,0,0,0.9)]">LATEST</span>
          <div className="min-w-0 flex-1 overflow-hidden" aria-hidden="true"><div className="hcx-ticker flex w-max gap-12 whitespace-nowrap pl-8 text-[#a3d9bd]">
            {ticker.map((item, index) => (
              <span key={`${item.href}-${index}`}>
                <span className={TAG_COLOR[item.tag]}>●</span> {item.title}
              </span>
            ))}
          </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
