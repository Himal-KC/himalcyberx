interface SectionHeadingProps {
  label?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  compact?: boolean;
}

export function SectionHeading({
  label,
  title,
  description,
  align = "left",
  compact = false,
}: SectionHeadingProps) {
  const alignClass = align === "center" ? "text-center mx-auto" : "text-left";
  const spacingClass = compact ? "mb-6 md:mb-8" : "mb-10 md:mb-12";

  return (
    <div className={`${spacingClass} max-w-2xl ${alignClass}`}>
      {label && <p className="hcx-eyebrow mb-4">{label}</p>}
      <h2 className="break-words text-3xl font-semibold tracking-[-0.025em] text-hcx-text md:text-[2.5rem] md:leading-[1.1]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-hcx-text-secondary">
          {description}
        </p>
      )}
    </div>
  );
}
