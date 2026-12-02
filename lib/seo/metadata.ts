import type { Metadata } from "next";
import { DEFAULT_SITE_SETTINGS } from "@/lib/settings/constants";
import type { PublicSiteSettings } from "@/lib/settings/site-settings";
import { toAbsoluteUrl } from "@/lib/seo/json-ld";
import { getSiteUrl } from "@/lib/seo/site-url";

export const DEFAULT_OG_IMAGE = {
  url: "/brand/og-default.png",
  width: 1200,
  height: 630,
  alt: "HimalCyberX — Decode the digital threat landscape",
} as const;

export function buildRootMetadata(settings: PublicSiteSettings): Metadata {
  const siteName = settings.siteName || DEFAULT_SITE_SETTINGS.siteName;
  const defaultTitle =
    settings.seoTitle ||
    `${siteName} — ${settings.siteTagline || DEFAULT_SITE_SETTINGS.siteTagline}`;
  const description =
    settings.seoDescription || DEFAULT_SITE_SETTINGS.seoDescription;
  const keywords = settings.seoKeywords.trim();
  const siteUrl = getSiteUrl();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: defaultTitle,
      template: `%s | ${siteName}`,
    },
    description,
    alternates: {
      types: { "application/rss+xml": `${siteUrl}/feed.xml` },
    },
    ...(keywords
      ? { keywords: keywords.split(",").map((keyword) => keyword.trim()) }
      : {}),
    openGraph: {
      type: "website",
      locale: "en_US",
      url: siteUrl,
      siteName,
      title: defaultTitle,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
}): Metadata {
  const siteUrl = getSiteUrl();

  return {
    title,
    description,
    ...(path
      ? {
          alternates: {
            canonical: `${siteUrl}${path}`,
            types: { "application/rss+xml": `${siteUrl}/feed.xml` },
          },
        }
      : {}),
    openGraph: {
      title,
      description,
      ...(path ? { url: `${siteUrl}${path}` } : {}),
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

export function buildContentMetadata({
  title,
  description,
  path,
  imageUrl,
}: {
  title: string;
  description: string;
  path: string;
  imageUrl?: string | null;
}): Metadata {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}${path}`;
  const absoluteImageUrl = toAbsoluteUrl(imageUrl, siteUrl);
  const images = absoluteImageUrl
    ? [{ url: absoluteImageUrl, alt: title }]
    : [DEFAULT_OG_IMAGE];

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteImageUrl ?? DEFAULT_OG_IMAGE.url],
    },
  };
}

export function buildTechArticleMetadata({
  title,
  description,
  path,
  imageUrl,
  publishedTime,
  modifiedTime,
}: {
  title: string;
  description: string;
  path: string;
  imageUrl?: string | null;
  publishedTime?: string | null;
  modifiedTime?: string | null;
}): Metadata {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}${path}`;
  const absoluteImageUrl = toAbsoluteUrl(imageUrl, siteUrl);
  const images = absoluteImageUrl
    ? [{ url: absoluteImageUrl, alt: title }]
    : [DEFAULT_OG_IMAGE];
  const authorName = DEFAULT_SITE_SETTINGS.publicAuthorName;
  const modified = modifiedTime || publishedTime || undefined;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    authors: [{ name: authorName }],
    openGraph: {
      type: "article",
      title,
      description,
      url,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modified ? { modifiedTime: modified } : {}),
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteImageUrl ?? DEFAULT_OG_IMAGE.url],
    },
  };
}

export function buildArticleMetadata({
  title,
  description,
  path,
  imageUrl,
  author,
  publishedTime,
  modifiedTime,
  ogTitle,
  ogDescription,
  imageAlt,
}: {
  title: string;
  description: string;
  path: string;
  imageUrl?: string | null;
  author: string;
  publishedTime: string;
  modifiedTime?: string;
  ogTitle?: string;
  ogDescription?: string;
  imageAlt?: string;
}): Metadata {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}${path}`;
  const absoluteImageUrl = toAbsoluteUrl(imageUrl, siteUrl);
  const resolvedOgTitle = ogTitle?.trim() || title;
  const resolvedOgDescription = ogDescription?.trim() || description;
  const resolvedImageAlt = imageAlt?.trim() || title;
  const images = absoluteImageUrl
    ? [{ url: absoluteImageUrl, alt: resolvedImageAlt }]
    : undefined;
  const modified = modifiedTime || publishedTime;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    authors: [{ name: author }],
    openGraph: {
      type: "article",
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      url,
      publishedTime,
      modifiedTime: modified,
      images,
    },
    twitter: {
      card: absoluteImageUrl ? "summary_large_image" : "summary",
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      ...(absoluteImageUrl ? { images: [absoluteImageUrl] } : {}),
    },
  };
}
