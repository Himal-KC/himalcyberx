"use client";

import { useState } from "react";

interface Point {
  date: string;
  views: number;
}

function formatDay(value: string): string {
  const iso = /^\d{8}$/.test(value) ? `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}` : value;
  const date = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

/** Area line chart with a tap/hover tooltip for each day. */
export function ViewsTrendChart({ series }: { series: Point[] }) {
  const width = 600;
  const height = 190;
  const max = Math.max(1, ...series.map((point) => point.views));
  const points = series.map((point, index) => ({
    ...point,
    x: (index / (series.length - 1)) * width,
    y: height - 14 - (point.views / max) * (height - 34),
  }));
  const peakIndex = points.reduce((best, point, index) => (point.views > points[best].views ? index : best), 0);
  const [active, setActive] = useState<number>(peakIndex);
  const line = points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
  const current = points[active];

  const pick = (clientX: number, target: HTMLDivElement) => {
    const rect = target.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setActive(Math.round(ratio * (points.length - 1)));
  };

  return (
    <div
      className="relative mt-4 h-52 w-full touch-pan-y select-none"
      onPointerMove={(event) => pick(event.clientX, event.currentTarget)}
      onPointerDown={(event) => pick(event.clientX, event.currentTarget)}
      role="img"
      aria-label={`Daily page views over the last ${points.length} days. Peak ${points[peakIndex].views} views.`}
    >
      <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="hcx-trend" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#4FE3C1" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#4FE3C1" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line key={ratio} x1="0" x2={width} y1={height * ratio} y2={height * ratio} stroke="rgba(169,163,199,0.08)" />
        ))}
        <path d={`${line} L${width} ${height} L0 ${height} Z`} fill="url(#hcx-trend)" />
        <path d={line} fill="none" stroke="#4FE3C1" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <line x1={current.x} x2={current.x} y1={current.y} y2={height} stroke="rgba(79,227,193,0.5)" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
      </svg>
      <span
        className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-hcx-green bg-hcx-bg"
        style={{ left: `${(current.x / width) * 100}%`, top: `${(current.y / height) * 100}%` }}
      />
      <div
        className="pointer-events-none absolute -translate-x-1/2 rounded-xl border border-hcx-border bg-hcx-bg/95 px-2.5 py-1.5 text-center shadow-lg"
        style={{
          left: `${Math.min(88, Math.max(12, (current.x / width) * 100))}%`,
          top: `${Math.max(0, (current.y / height) * 100 - 30)}%`,
        }}
      >
        <p className="text-sm font-semibold text-hcx-text tabular-nums">{current.views.toLocaleString("en-AU")}</p>
        <p className="text-[10px] text-hcx-text-secondary">{formatDay(current.date)}</p>
      </div>
    </div>
  );
}
