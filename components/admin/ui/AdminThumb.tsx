/** Small cover-image thumbnail for admin lists (falls back to a gradient tile). */
export function AdminThumb({ src, alt, title }: { src: string | null | undefined; alt?: string | null; title: string }) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- tiny admin thumbnail, any storage host
      <img
        src={src}
        alt={alt ?? ""}
        loading="lazy"
        decoding="async"
        className="h-11 w-[4.5rem] shrink-0 rounded-xl border border-hcx-border object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="grid h-11 w-[4.5rem] shrink-0 place-items-center rounded-xl border border-hcx-border bg-gradient-to-br from-[#0f3d32] to-[#141519] text-sm font-semibold text-hcx-cyan"
    >
      {title.trim().charAt(0).toUpperCase() || "•"}
    </span>
  );
}
