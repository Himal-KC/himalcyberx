import type { Metadata } from "next";
import { AboutContent } from "@/components/about/AboutContent";
import { FounderProfile } from "@/components/about/FounderProfile";
import { PageShell } from "@/components/layout/PageShell";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getSiteSettings } from "@/lib/settings/site-settings";

export const metadata: Metadata = buildPageMetadata({
  title: "About | Cybersecurity Research & Learning",
  description:
    "Learn about HimalCyberX, its cybersecurity research focus, editorial approach, source standards and commitment to practical, defensive security education.",
  path: "/about",
});

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <PageShell>
      <Breadcrumb items={[{ label: "About" }]} />
      <FounderProfile />
      <AboutContent settings={settings} />
    </PageShell>
  );
}
