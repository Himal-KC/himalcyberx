"use client";

import Image from "next/image";
import { cleanImageAlt } from "@/lib/content/image-alt";
import { useState } from "react";
import type { ArticlePattern } from "@/lib/articles";
import { ArticlePlaceholder } from "@/components/ArticlePlaceholder";

interface ArticleFeaturedVisualProps {
  featured_image: string | null;
  pattern?: ArticlePattern | null;
  title: string;
  imageAlt?: string | null;
  className?: string;
  /** Load eagerly with high priority (use for the main image above the fold). */
  priority?: boolean;
  /** Responsive sizes hint for the optimizer. */
  sizes?: string;
}

/**
 * Supabase Storage images are allowed in next.config remotePatterns, so they can
 * go through the Next.js image optimizer (resized, converted to WebP/AVIF).
 * Anything else falls back to a plain <img>.
 */
function isOptimizableImage(url: string): boolean {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) {
    return false;
  }
  try {
    const image = new URL(url);
    const supabase = new URL(supabaseUrl);
    return (
      image.hostname === supabase.hostname &&
      image.pathname.startsWith("/storage/v1/object/public/")
    );
  } catch {
    return false;
  }
}

export function ArticleFeaturedVisual({
  featured_image,
  pattern,
  title,
  imageAlt,
  className = "h-56 sm:h-72",
  priority = false,
  sizes = "(min-width: 1280px) 40vw, (min-width: 768px) 50vw, 100vw",
}: ArticleFeaturedVisualProps) {
  const [imageError, setImageError] = useState(false);
  const resolvedAlt = cleanImageAlt(imageAlt, title);

  if (featured_image && !imageError) {
    if (isOptimizableImage(featured_image)) {
      return (
        <Image
          src={featured_image}
          alt={resolvedAlt}
          width={1536}
          height={864}
          sizes={sizes}
          priority={priority}
          className={`w-full max-w-full object-cover ${className}`}
          onError={() => setImageError(true)}
        />
      );
    }

    return (
      // External admin-provided URLs outside Supabase Storage.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={featured_image}
        alt={resolvedAlt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={`w-full max-w-full object-cover ${className}`}
        onError={() => setImageError(true)}
      />
    );
  }

  return (
    <ArticlePlaceholder
      variant={pattern ?? "featured"}
      className={className}
    />
  );
}
