import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { HIMAL_KC } from "@/lib/authors";
import { focusRing } from "@/lib/page-data";

const ICONS: Record<string, ReactNode> = {
  LinkedIn: (
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1v6.46h-4v-5.73c0-1.37-.03-3.13-1.9-3.13-1.91 0-2.2 1.49-2.2 3.03v5.83h-4v-12Z" />
  ),
  GitHub: (
    <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.26-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.5 9.5 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.39.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.86v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
  ),
  Facebook: (
    <path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v1.7H7.5v3.3h2.8V21h3.7v-9.2h2.8l.4-3.3H14Z" />
  ),
  "Liquid Society": (
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.93 6h-2.95a15.6 15.6 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.93 8ZM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96ZM4.26 14a8.2 8.2 0 0 1 0-4h3.38a16.5 16.5 0 0 0 0 4H4.26Zm.81 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.99 7.99 0 0 1 5.07 16Zm2.95-8H5.07a7.99 7.99 0 0 1 4.33-3.56A15.6 15.6 0 0 0 8.02 8ZM12 19.96A14 14 0 0 1 10.09 16h3.82A14 14 0 0 1 12 19.96ZM14.34 14H9.66a14.6 14.6 0 0 1 0-4h4.68a14.6 14.6 0 0 1 0 4Zm.26 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56ZM16.36 14a16.5 16.5 0 0 0 0-4h3.38a8.2 8.2 0 0 1 0 4h-3.38Z" />
  ),
};

const FOCUS = ["Threat intelligence", "Vulnerability analysis", "Digital forensics", "Hands-on cyber labs", "AI security", "Secure web development"];

/** Founder profile at the top of the About page. */
export function FounderProfile() {
  const author = HIMAL_KC;
  return (
    <section className="relative overflow-hidden border-b border-hcx-border">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background:radial-gradient(700px_380px_at_18%_20%,rgba(0,255,140,0.10),transparent_70%)]" />
      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="flex flex-col items-center gap-8 text-center md:flex-row md:items-center md:gap-12 md:text-left">
          <div className="relative shrink-0">
            <div aria-hidden="true" className="absolute -inset-2 rounded-full bg-[conic-gradient(from_180deg,#00ff8c,rgba(0,255,140,0.1),#00ff8c)] opacity-70 blur-[2px]" />
            <div className="relative h-44 w-44 overflow-hidden rounded-full border-[3px] border-[#00ff8c] bg-black shadow-[0_0_40px_-6px_rgba(0,255,140,0.6)] sm:h-52 sm:w-52">
              <Image
                src={author.image ?? "/authors/himal-kc-profile.jpg"}
                alt={`${author.name}, founder of HimalCyberX`}
                fill
                sizes="208px"
                priority
                className="object-cover"
              />
            </div>
            <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full border border-[#00ff8c]/50 bg-black/85 px-2.5 py-1 font-tech text-[10px] tracking-[0.12em] text-[#00ff8c]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00ff8c] shadow-[0_0_8px_#00ff8c]" aria-hidden="true" />
              ONLINE
            </span>
          </div>

          <div className="min-w-0">
            <p className="font-tech text-[12px] tracking-[0.2em] text-hcx-cyan">{"// about the founder"}</p>
            <h1 className="mt-3 text-5xl font-bold tracking-[-0.03em] text-[#f3f6f4] sm:text-6xl">{author.name}</h1>
            <p className="mt-3 font-reading text-xl italic text-hcx-cyan sm:text-2xl">{author.role}</p>
            <ul className="mt-7 flex flex-wrap justify-center gap-2.5 md:justify-start">
              {author.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 rounded-full border border-hcx-cyan/30 bg-black/40 px-4 py-2 text-sm font-medium text-hcx-text transition-colors hover:border-hcx-cyan hover:bg-hcx-cyan/10 hover:text-hcx-cyan ${focusRing}`}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
                      {ICONS[link.label] ?? ICONS["Liquid Society"]}
                    </svg>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 grid gap-10 border-t border-hcx-border pt-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-[#f3f6f4]">
              The <span className="font-reading italic text-hcx-cyan">story</span>
            </h2>
            <div className="mt-5 space-y-5 font-reading text-[1.15rem] leading-[1.8] text-[#d9ddd8]">
              <p>
                Every breach starts with one small mistake: a missed patch, a reused password, a link clicked too
                quickly. <strong className="font-semibold text-white">HimalCyberX</strong> began with Himal&apos;s
                curiosity about how those mistakes get exploited, and a simple idea: if you understand how attackers
                think, you can stop the mistake from being yours.
              </p>
              <p>
                Based in Sydney, Himal built HimalCyberX to be the security briefing he always wanted:{" "}
                <strong className="font-semibold text-white">fresh news every day</strong>, written from the original
                reports with every source listed, plus step-by-step tutorials and hands-on cyber labs you can run safely
                at home. Each piece is fact-checked against its sources before it goes live.
              </p>
              <p>
                He&apos;s studying a Bachelor of Information Technology (Cyber Security) at Kent Institute in Sydney,
                and he designs and builds the site himself with Next.js, React and Supabase.
              </p>
              <p>
                Away from security, Himal also runs{" "}
                <a href="https://liquidsociety.co" target="_blank" rel="noopener noreferrer" className="text-white underline decoration-hcx-cyan decoration-2 underline-offset-4 hover:text-hcx-cyan">
                  Liquid Society
                </a>
                , a home bar guide with more than 1,600 cocktails and mocktails, guided recipes and party tools.
              </p>
            </div>
          </div>

          <aside className="h-fit rounded-xl border border-hcx-cyan/25 bg-[rgba(3,14,8,0.8)] p-6 shadow-[0_0_40px_-20px_rgba(0,255,140,0.5)]">
            <dl className="space-y-5">
              <div>
                <dt className="font-tech text-[11px] tracking-[0.18em] text-hcx-cyan">BASED IN</dt>
                <dd className="mt-1.5 text-hcx-text">{author.location}</dd>
              </div>
              <div>
                <dt className="font-tech text-[11px] tracking-[0.18em] text-hcx-cyan">STUDYING</dt>
                <dd className="mt-1.5 text-hcx-text">{author.education}</dd>
              </div>
              <div>
                <dt className="font-tech text-[11px] tracking-[0.18em] text-hcx-cyan">ON THE SITE</dt>
                <dd className="mt-1.5 text-hcx-text">A news story, a tutorial and a cyber lab every day</dd>
              </div>
              <div>
                <dt className="font-tech text-[11px] tracking-[0.18em] text-hcx-cyan">FOCUS AREAS</dt>
                <dd className="mt-2.5 flex flex-wrap gap-2">
                  {FOCUS.map((item) => (
                    <span key={item} className="rounded-full border border-hcx-border px-3 py-1 text-[13px] text-hcx-text">
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="font-tech text-[11px] tracking-[0.18em] text-hcx-cyan">ALSO RUNS</dt>
                <dd className="mt-1.5">
                  <a href="https://liquidsociety.co" target="_blank" rel="noopener noreferrer" className={`text-hcx-text underline decoration-hcx-cyan underline-offset-4 hover:text-hcx-cyan ${focusRing}`}>
                    liquidsociety.co ↗
                  </a>
                </dd>
              </div>
            </dl>
          </aside>
        </div>

        <p className="mt-12 rounded-lg border-l-2 border-hcx-cyan bg-[rgba(0,255,140,0.04)] px-5 py-4 text-sm leading-relaxed text-hcx-text-secondary">
          HimalCyberX publishes defensive security content for learning. Only test systems you own or have written
          permission to test. Got a question or a story tip?{" "}
          <Link href="/contact" className="text-hcx-cyan underline underline-offset-4">
            Get in touch
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
