import { Header } from "@/components/Header";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { SecurityUpdateBar } from "@/components/SecurityUpdateBar";
import { TerminalHero, type TerminalFeedItem } from "@/components/hero/TerminalHero";
import { ThreatMap } from "@/components/homepage/ThreatMap";
import { ExploreTopicsSection } from "@/components/homepage/ExploreTopicsSection";
import { FeaturedContentSection } from "@/components/homepage/FeaturedContentSection";
import { LatestArticlesSection } from "@/components/homepage/LatestArticlesSection";
import { LearnAndPracticeSection } from "@/components/homepage/LearnAndPracticeSection";
import { Newsletter } from "@/components/Newsletter";
import { Footer } from "@/components/Footer";
import { getHomepageDiscoveryData } from "@/lib/supabase/public-homepage";
import { getSiteSettings } from "@/lib/settings/site-settings";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildOrganizationStructuredData,
  buildWebSiteStructuredData,
} from "@/lib/seo/site-structured-data";

export const metadata: Metadata = buildPageMetadata({
  title: "HimalCyberX | Cybersecurity News, Threat Intelligence & Cyber Labs",
  description:
    "Independent cybersecurity news, threat intelligence, security research and practical cyber labs from HimalCyberX.",
  path: "/",
});

export const revalidate = 60;

export default async function Home() {
  const [discovery, settings] = await Promise.all([
    getHomepageDiscoveryData(),
    getSiteSettings(),
  ]);

  const newestArticle =
    discovery.featuredContent.find((item) => item.type === "article") ?? null;
  const articleItem = newestArticle
    ? { title: newestArticle.title, href: newestArticle.href }
    : discovery.latestArticles[0]
      ? { title: discovery.latestArticles[0].title, href: `/articles/${discovery.latestArticles[0].slug}` }
      : null;
  const feed: TerminalFeedItem[] = [
    ...(articleItem ? [{ tag: "NEWS" as const, ...articleItem }] : []),
    ...discovery.latestArticles
      .filter((article) => `/articles/${article.slug}` !== articleItem?.href)
      .slice(0, 1)
      .map((article) => ({ tag: "NEWS" as const, title: article.title, href: `/articles/${article.slug}` })),
    ...discovery.latestTutorials
      .slice(0, 1)
      .map((tutorial) => ({ tag: "GUIDE" as const, title: tutorial.title, href: `/tutorials/${tutorial.slug}` })),
    ...discovery.latestLabs
      .slice(0, 1)
      .map((lab) => ({ tag: "LAB" as const, title: lab.title, href: `/cyber-lab/${lab.slug}` })),
  ];

  return (
    <>
      <JsonLd data={buildOrganizationStructuredData()} />
      <JsonLd data={buildWebSiteStructuredData()} />
      <Header />
      <SecurityUpdateBar />
      <main>
        <TerminalHero feed={feed} />
        <ThreatMap items={feed} />
        <FeaturedContentSection items={discovery.featuredContent} />
        <LatestArticlesSection articles={discovery.latestArticles} />
        <LearnAndPracticeSection
          labs={discovery.latestLabs}
          tutorials={discovery.latestTutorials}
        />
        <ExploreTopicsSection />
        <Newsletter />
      </main>
      <Footer settings={settings} />
    </>
  );
}
