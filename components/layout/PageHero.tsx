import { MountainRidge } from "@/components/MountainRidge";

interface PageHeroProps {
  title: string;
  description: string;
  label?: string;
  supportingText?: string;
  compact?: boolean;
}

export function PageHero({
  title,
  description,
  label,
  supportingText,
  compact = false,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-hcx-border">
      <div className="hcx-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 55% 60% at 15% 0%, rgba(157,140,255,0.10), transparent 70%)",
        }}
      />
      <div
        className={`relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${
          compact ? "pt-10 pb-14 sm:pt-12 sm:pb-16" : "pt-12 pb-16 sm:pt-16 sm:pb-20"
        }`}
      >
        {label && <p className="hcx-eyebrow">{label}</p>}
        <h1
          className={`break-words text-4xl font-semibold tracking-[-0.03em] text-hcx-text sm:text-5xl ${label ? "mt-4" : ""}`}
        >
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-hcx-text-secondary sm:text-lg">
          {description}
        </p>
        {supportingText ? (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-hcx-text-secondary/75">
            {supportingText}
          </p>
        ) : null}
      </div>
      <MountainRidge className="pointer-events-none absolute inset-x-0 bottom-0 h-10 w-full opacity-80 sm:h-14" />
    </section>
  );
}
