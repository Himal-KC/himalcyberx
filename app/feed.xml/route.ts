import { getSiteUrl } from "@/lib/seo/site-url";
import { getLatestArticles } from "@/lib/supabase/public-articles";
import { labPath } from "@/lib/supabase/public-labs";
import { tutorialPath } from "@/lib/supabase/public-tutorials";
import { getPublishedLabs, getPublishedTutorials } from "@/lib/supabase/queries";

export const revalidate = 900;

interface FeedItem {
  title: string;
  link: string;
  description: string;
  category: string;
  published: string;
  image: string | null;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? new Date().toUTCString() : date.toUTCString();
}

export async function GET() {
  const siteUrl = getSiteUrl();
  const [articles, tutorials, labs] = await Promise.all([
    getLatestArticles(30),
    getPublishedTutorials(),
    getPublishedLabs(),
  ]);

  const items: FeedItem[] = [
    ...articles.map((article) => ({
      title: article.title,
      link: `${siteUrl}/articles/${article.slug}`,
      description: article.excerpt,
      category: article.category,
      published: article.publishedAtIso,
      image: article.featured_image,
    })),
    ...tutorials.map((tutorial) => ({
      title: tutorial.title,
      link: `${siteUrl}${tutorialPath(tutorial.slug)}`,
      description: tutorial.description ?? "",
      category: "Tutorials",
      published: tutorial.published_at ?? tutorial.created_at,
      image: tutorial.featured_image,
    })),
    ...labs.map((lab) => ({
      title: lab.title,
      link: `${siteUrl}${labPath(lab.slug)}`,
      description: lab.description ?? "",
      category: "Cyber Lab",
      published: lab.published_at ?? lab.created_at,
      image: lab.featured_image,
    })),
  ]
    .filter((item) => item.published)
    .sort((left, right) => right.published.localeCompare(left.published))
    .slice(0, 40);

  const lastBuild = items[0]?.published ?? new Date().toISOString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>HimalCyberX</title>
    <link>${siteUrl}</link>
    <description>Independent cybersecurity news, threat intelligence, tutorials and hands-on cyber labs.</description>
    <language>en</language>
    <lastBuildDate>${toRfc822(lastBuild)}</lastBuildDate>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
${items
  .map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid isPermaLink="true">${escapeXml(item.link)}</guid>
      <description>${escapeXml(item.description)}</description>
      <category>${escapeXml(item.category)}</category>
      <pubDate>${toRfc822(item.published)}</pubDate>${
        item.image ? `\n      <media:content url="${escapeXml(item.image)}" medium="image" />` : ""
      }
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=900, stale-while-revalidate=3600",
    },
  });
}
