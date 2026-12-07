"use client";

import { useEffect, useState } from "react";
import { focusRing } from "@/lib/page-data";

interface Heading {
  id: string;
  text: string;
}

/** Desktop "On this page" rail that highlights the section being read. */
export function StickyOutline({ headings, readTime }: { headings: Heading[]; readTime?: string }) {
  const [active, setActive] = useState(headings[0]?.id ?? "");

  useEffect(() => {
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null);
    if (elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) setActive(visible[0].target.id);
      },
      { rootMargin: "0px 0px -70% 0px" },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 3) return null;

  return (
    <nav aria-label="On this page" className="sticky top-24 font-tech text-[12px] leading-relaxed">
      <p className="mb-3 tracking-[0.16em] text-hcx-text-secondary">ON THIS PAGE</p>
      <ol className="space-y-2">
        {headings.map((heading, index) => {
          const isActive = heading.id === active;
          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                className={`flex gap-2 transition-colors ${focusRing} ${isActive ? "text-hcx-cyan" : "text-hcx-text-secondary/70 hover:text-hcx-text"}`}
              >
                <span aria-hidden="true">{isActive ? "▸" : " "}</span>
                <span className="tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                <span className="line-clamp-2 font-sans text-[13px]">{heading.text}</span>
              </a>
            </li>
          );
        })}
      </ol>
      {readTime ? <p className="mt-5 text-hcx-text-secondary/60">{readTime}</p> : null}
    </nav>
  );
}
