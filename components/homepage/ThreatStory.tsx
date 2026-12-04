"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { focusRing } from "@/lib/page-data";

/*
 * "Threat Story": a scroll-scrubbed, full-screen particle scene. Thousands of
 * green particles assemble into a shape for each chapter (envelope, padlock,
 * server, database) and blow apart as you scroll on. Native scroll drives it
 * (no scroll-jacking); visitors who prefer reduced motion get static cards.
 */

interface Chapter {
  number: string;
  title: string;
  kicker: string;
  body: string;
  href: string;
  cta: string;
  color: [number, number, number];
  draw: (context: CanvasRenderingContext2D) => void;
}

const CHAPTERS: Chapter[] = [
  {
    number: "01",
    title: "PHISHING",
    kicker: "Initial access",
    body: "One convincing email is still how most breaches start. Learn to spot the lure before anyone clicks.",
    href: "/threats",
    cta: "Phishing & threat intel",
    color: [0, 255, 140],
    draw: (context) => {
      context.lineWidth = 7;
      context.strokeRect(28, 52, 144, 96);
      context.beginPath();
      context.moveTo(28, 52);
      context.lineTo(100, 108);
      context.lineTo(172, 52);
      context.moveTo(28, 148);
      context.lineTo(82, 98);
      context.moveTo(172, 148);
      context.lineTo(118, 98);
      context.stroke();
    },
  },
  {
    number: "02",
    title: "RANSOMWARE",
    kicker: "Encryption & extortion",
    body: "Gangs lock your files and threaten to leak them. See how they get in, and the controls that stop them.",
    href: "/threats",
    cta: "Ransomware coverage",
    color: [255, 59, 92],
    draw: (context) => {
      context.lineWidth = 11;
      context.beginPath();
      context.arc(100, 82, 32, Math.PI, 0);
      context.moveTo(68, 82);
      context.lineTo(68, 96);
      context.moveTo(132, 82);
      context.lineTo(132, 96);
      context.stroke();
      context.fillRect(52, 92, 96, 78);
      context.globalCompositeOperation = "destination-out";
      context.beginPath();
      context.arc(100, 122, 10, 0, Math.PI * 2);
      context.fill();
      context.fillRect(95, 126, 10, 26);
      context.globalCompositeOperation = "source-over";
    },
  },
  {
    number: "03",
    title: "ZERO-DAY",
    kicker: "Exploited vulnerabilities",
    body: "Unpatched edge devices and servers are prime targets. Track the CVEs attackers are exploiting right now.",
    href: "/vulnerabilities",
    cta: "Vulnerability news",
    color: [255, 176, 32],
    draw: (context) => {
      context.lineWidth = 6;
      for (let row = 0; row < 3; row += 1) {
        const y = 40 + row * 44;
        context.strokeRect(40, y, 120, 34);
        context.fillRect(54, y + 13, 8, 8);
        context.fillRect(68, y + 13, 8, 8);
        context.beginPath();
        context.moveTo(96, y + 17);
        context.lineTo(146, y + 17);
        context.stroke();
      }
    },
  },
  {
    number: "04",
    title: "DATA LEAK",
    kicker: "Exfiltration",
    body: "Stolen records end up on leak sites. Learn how investigators trace what was taken and how.",
    href: "/forensics",
    cta: "Forensics & response",
    color: [79, 227, 193],
    draw: (context) => {
      context.lineWidth = 7;
      context.beginPath();
      context.ellipse(100, 48, 52, 16, 0, 0, Math.PI * 2);
      context.moveTo(48, 48);
      context.lineTo(48, 146);
      context.moveTo(152, 48);
      context.lineTo(152, 146);
      context.stroke();
      context.beginPath();
      context.ellipse(100, 97, 52, 16, 0, 0, Math.PI);
      context.stroke();
      context.beginPath();
      context.ellipse(100, 146, 52, 16, 0, 0, Math.PI);
      context.stroke();
    },
  },
];

const GLYPHS = "01アイウエオカキ<>{}#$%&*/\\";

function sampleShape(draw: Chapter["draw"], count: number): Float32Array {
  const size = 200;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  const points: Array<[number, number]> = [];
  if (context) {
    context.fillStyle = "#fff";
    context.strokeStyle = "#fff";
    context.lineCap = "round";
    context.lineJoin = "round";
    draw(context);
    const { data } = context.getImageData(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        if (data[(y * size + x) * 4 + 3] > 128) points.push([(x - 100) / 100, (y - 100) / 100]);
      }
    }
  }
  const out = new Float32Array(count * 2);
  for (let index = 0; index < count; index += 1) {
    const point = points.length > 0 ? points[(index * 7919) % points.length] : [0, 0];
    out[index * 2] = point[0] + (Math.random() - 0.5) * 0.015;
    out[index * 2 + 1] = point[1] + (Math.random() - 0.5) * 0.015;
  }
  return out;
}

const ease = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export function ThreatStory() {
  const [reduced, setReduced] = useState<boolean | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const numberRef = useRef<HTMLSpanElement>(null);
  const railRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (reduced !== false) return;
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!section || !canvas || !context) return;

    const small = window.innerWidth < 768;
    const count = small ? 900 : 2200;
    const shapes = CHAPTERS.map((chapter) => sampleShape(chapter.draw, count));
    const scatter = CHAPTERS.map(() => {
      const values = new Float32Array(count * 2);
      for (let index = 0; index < count; index += 1) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 1.2 + Math.random() * 1.8;
        values[index * 2] = Math.cos(angle) * radius;
        values[index * 2 + 1] = Math.sin(angle) * radius;
      }
      return values;
    });
    const current = new Float32Array(count * 2);
    current.set(scatter[0]);
    const glyphs = Array.from({ length: count }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let lastChapter = -1;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const progress = () => {
      const rect = section.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      return total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
    };

    const render = (time: number) => {
      frame = window.requestAnimationFrame(render);
      if (!visible || document.hidden) return;

      const p = progress();
      const position = Math.min(CHAPTERS.length - 0.0001, p * CHAPTERS.length);
      const chapterIndex = Math.floor(position);
      const local = position - chapterIndex;
      const form = ease(local / 0.3);
      const explode = ease((local - 0.72) / 0.28);
      const shape = shapes[chapterIndex];
      const from = scatter[chapterIndex];
      const to = scatter[(chapterIndex + 1) % CHAPTERS.length];
      const [r, g, b] = CHAPTERS[chapterIndex].color;
      const scale = Math.min(width, height) * (small ? 0.4 : 0.42);
      const centerX = small ? width / 2 : width * 0.68;
      const centerY = height / 2;
      const wobble = time / 1400;

      context.fillStyle = "rgba(3, 8, 5, 0.32)";
      context.fillRect(0, 0, width, height);
      context.font = `${small ? 9 : 11}px "JetBrains Mono", ui-monospace, monospace`;

      for (let index = 0; index < count; index += 1) {
        const i2 = index * 2;
        const sx = shape[i2] + Math.sin(wobble + index) * 0.006;
        const sy = shape[i2 + 1] + Math.cos(wobble + index * 1.3) * 0.006;
        let tx = from[i2] + (sx - from[i2]) * form;
        let ty = from[i2 + 1] + (sy - from[i2 + 1]) * form;
        tx += (to[i2] - tx) * explode;
        ty += (to[i2 + 1] - ty) * explode;
        current[i2] += (tx - current[i2]) * 0.18;
        current[i2 + 1] += (ty - current[i2 + 1]) * 0.18;

        const x = centerX + current[i2] * scale;
        const y = centerY + current[i2 + 1] * scale;
        if (index % 9 === 0) {
          context.fillStyle = `rgba(${r}, ${g}, ${b}, 0.9)`;
          context.fillText(glyphs[index], x, y);
        } else {
          const alpha = 0.35 + 0.55 * form * (1 - explode);
          context.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
          context.fillRect(x, y, 2, 2);
        }
      }

      // Text panels: fade with the shape.
      const textAlpha = Math.max(0, Math.min(1, (local - 0.12) / 0.15)) * (1 - Math.max(0, (local - 0.78) / 0.15));
      panelRefs.current.forEach((panel, index) => {
        if (!panel) return;
        const active = index === chapterIndex;
        panel.style.opacity = active ? String(textAlpha) : "0";
        panel.style.transform = active ? `translateY(${(1 - textAlpha) * 24}px)` : "translateY(24px)";
        panel.style.pointerEvents = active && textAlpha > 0.5 ? "auto" : "none";
        panel.style.visibility = active && textAlpha > 0.05 ? "visible" : "hidden";
      });
      if (chapterIndex !== lastChapter) {
        lastChapter = chapterIndex;
        if (numberRef.current) numberRef.current.textContent = CHAPTERS[chapterIndex].number;
        railRefs.current.forEach((dot, index) => {
          if (dot) dot.dataset.active = String(index === chapterIndex);
        });
      }
      if (progressRef.current) progressRef.current.style.transform = `scaleY(${p})`;
    };

    resize();
    frame = window.requestAnimationFrame(render);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(section);
    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [reduced]);

  if (reduced) {
    return (
      <section className="border-b border-hcx-border bg-hcx-bg py-16" aria-labelledby="threat-story-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="hcx-eyebrow">Threat story</p>
          <h2 id="threat-story-heading" className="mt-3 text-3xl font-semibold text-hcx-text">How an attack unfolds</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {CHAPTERS.map((chapter) => (
              <Link key={chapter.number} href={chapter.href} className={`rounded-2xl border border-hcx-border bg-hcx-card p-5 ${focusRing}`}>
                <p className="font-tech text-sm text-hcx-cyan">{chapter.number} · {chapter.kicker}</p>
                <p className="mt-2 text-xl font-semibold text-hcx-text">{chapter.title}</p>
                <p className="mt-2 text-sm text-hcx-text-secondary">{chapter.body}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="relative border-b border-hcx-border bg-[#030805]"
      style={{ height: `${CHAPTERS.length * 100 + 60}vh` }}
      aria-labelledby="threat-story-heading"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
        <div aria-hidden="true" className="hcx-crt-lines pointer-events-none absolute inset-0" />

        <div className="relative mx-auto flex h-full max-w-6xl flex-col px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between font-tech text-[11px] tracking-[0.2em] text-hcx-text-secondary">
            <h2 id="threat-story-heading" className="text-hcx-cyan">// THREAT STORY · HOW AN ATTACK UNFOLDS</h2>
            <span className="hidden sm:inline">SCROLL ↓</span>
          </div>

          <span
            ref={numberRef}
            aria-hidden="true"
            className="pointer-events-none mt-6 font-tech text-[22vw] font-bold leading-none text-white/[0.04] sm:text-[12rem]"
          >
            01
          </span>

          <div className="relative flex-1">
            {CHAPTERS.map((chapter, index) => (
              <div
                key={chapter.number}
                ref={(node) => {
                  panelRefs.current[index] = node;
                }}
                className="absolute bottom-6 left-0 max-w-md transition-none sm:bottom-auto sm:top-[8%]"
                style={{ opacity: index === 0 ? 1 : 0 }}
              >
                <p className="font-tech text-xs tracking-[0.24em]" style={{ color: `rgb(${chapter.color.join(",")})` }}>
                  {chapter.number} · {chapter.kicker.toUpperCase()}
                </p>
                <h3
                  className="hcx-glitch mt-3 text-5xl font-bold tracking-[-0.03em] text-white sm:text-7xl"
                  style={{ textShadow: `0 0 40px rgba(${chapter.color.join(",")},0.45)` }}
                >
                  {chapter.title}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-hcx-text-secondary sm:text-lg">{chapter.body}</p>
                <Link
                  href={chapter.href}
                  className={`mt-6 inline-flex items-center gap-2 border px-5 py-3 font-tech text-sm transition hover:bg-white/5 ${focusRing}`}
                  style={{ borderColor: `rgb(${chapter.color.join(",")})`, color: `rgb(${chapter.color.join(",")})` }}
                >
                  &gt; {chapter.cta}
                </Link>
              </div>
            ))}
          </div>

          <div className="absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-3 sm:right-6" aria-hidden="true">
            <div className="relative h-40 w-px bg-hcx-border">
              <div ref={progressRef} className="absolute inset-0 origin-top scale-y-0 bg-hcx-cyan" />
            </div>
            <div className="flex flex-col gap-6">
              {CHAPTERS.map((chapter, index) => (
                <span
                  key={chapter.number}
                  ref={(node) => {
                    railRefs.current[index] = node;
                  }}
                  data-active={index === 0 ? "true" : "false"}
                  className="font-tech text-[10px] text-hcx-text-secondary/50 data-[active=true]:text-hcx-cyan"
                >
                  {chapter.number}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
