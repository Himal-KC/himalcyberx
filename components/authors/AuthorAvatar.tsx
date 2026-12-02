import Image from "next/image";
import type { AuthorProfile } from "@/lib/authors";

export function AuthorAvatar({
  author,
  size = 56,
}: {
  author: AuthorProfile;
  size?: number;
}) {
  if (author.image) {
    return (
      <Image
        src={author.image}
        alt={author.name}
        width={size}
        height={size}
        className="shrink-0 rounded-full border border-hcx-cyan/40 object-cover"
      />
    );
  }

  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full border border-hcx-cyan/40 bg-hcx-cyan/10 font-semibold text-hcx-cyan"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      aria-hidden="true"
    >
      {author.initials}
    </span>
  );
}
