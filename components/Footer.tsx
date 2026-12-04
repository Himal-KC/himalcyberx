import Link from "next/link";
import { CookiePreferencesLink } from "@/components/consent/CookiePreferencesLink";
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/icons";
import { footerCompanyLinks, footerLegalLinks } from "@/lib/footer-links";
import { focusRing } from "@/lib/page-data";
import { DEFAULT_SITE_SETTINGS } from "@/lib/settings/constants";
import type { PublicSiteSettings } from "@/lib/settings/site-settings";

function SiteNameDisplay({ name }: { name: string }) {
  if (name === "HimalCyberX") {
    return (
      <>
        <span className="text-hcx-text">Himal</span>
        <span className="text-hcx-cyan">CyberX</span>
      </>
    );
  }

  const cyberIndex = name.indexOf("Cyber");
  if (cyberIndex > 0) {
    return (
      <>
        <span className="text-hcx-text">{name.slice(0, cyberIndex)}</span>
        <span className="text-hcx-cyan">{name.slice(cyberIndex)}</span>
      </>
    );
  }

  return <span className="text-hcx-text">{name}</span>;
}

function buildSocialLinks(settings: PublicSiteSettings) {
  const links: Array<{
    label: string;
    href: string;
    icon: typeof GitHubIcon;
  }> = [];

  if (settings.githubUrl) {
    links.push({
      label: "GitHub",
      href: settings.githubUrl,
      icon: GitHubIcon,
    });
  }

  if (settings.linkedinUrl) {
    links.push({
      label: "LinkedIn",
      href: settings.linkedinUrl,
      icon: LinkedInIcon,
    });
  }

  if (settings.xUrl) {
    links.push({ label: "X", href: settings.xUrl, icon: XIcon });
  }

  return links;
}

function resolveSettings(settings?: PublicSiteSettings): PublicSiteSettings {
  return (
    settings ?? {
      siteName: DEFAULT_SITE_SETTINGS.siteName,
      siteTagline: DEFAULT_SITE_SETTINGS.siteTagline,
      publicAuthorName: DEFAULT_SITE_SETTINGS.publicAuthorName,
      contactEmail: DEFAULT_SITE_SETTINGS.contactEmail,
      footerDescription: DEFAULT_SITE_SETTINGS.footerDescription,
      githubUrl: DEFAULT_SITE_SETTINGS.githubUrl,
      linkedinUrl: DEFAULT_SITE_SETTINGS.linkedinUrl,
      xUrl: DEFAULT_SITE_SETTINGS.xUrl,
      seoTitle: DEFAULT_SITE_SETTINGS.seoTitle,
      seoDescription: DEFAULT_SITE_SETTINGS.seoDescription,
      seoKeywords: DEFAULT_SITE_SETTINGS.seoKeywords,
      locationDisplay: DEFAULT_SITE_SETTINGS.locationDisplay,
    }
  );
}

interface FooterProps {
  settings?: PublicSiteSettings;
}

export function Footer({ settings: settingsProp }: FooterProps) {
  const settings = resolveSettings(settingsProp);
  const socialLinks = buildSocialLinks(settings);
  const currentYear = new Date().getFullYear();
  const showFooterDescription =
    settings.footerDescription &&
    settings.footerDescription !== settings.siteTagline;

  return (
    <footer className="relative border-t border-hcx-cyan/20 bg-[#020604]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-hcx-cyan/70 to-transparent shadow-[0_0_18px_rgba(0,255,140,0.6)]"
      />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-md">
            <Link
              href="/"
              className={`inline-flex items-center text-2xl font-bold tracking-tight ${focusRing}`}
              aria-label={`${settings.siteName} home`}
            >
              <SiteNameDisplay name={settings.siteName} />
            </Link>
            <p className="mt-3 font-tech text-sm text-hcx-cyan">&gt; {settings.siteTagline}</p>
            {showFooterDescription ? (
              <p className="mt-3 text-sm leading-relaxed text-hcx-text-secondary">{settings.footerDescription}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-4 lg:items-end">
            {socialLinks.length > 0 ? (
              <div className="flex items-center gap-2">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex h-11 w-11 items-center justify-center border border-hcx-cyan/25 text-hcx-text-secondary transition-all hover:border-hcx-cyan hover:text-hcx-cyan hover:shadow-[0_0_18px_-4px_rgba(0,255,140,0.7)] ${focusRing}`}
                      aria-label={social.label}
                    >
                      <Icon />
                    </a>
                  );
                })}
              </div>
            ) : null}
            <div className="flex flex-wrap items-center gap-3">
              {settings.contactEmail ? (
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className={`font-tech text-sm text-hcx-text-secondary transition-colors hover:text-hcx-cyan ${focusRing}`}
                >
                  {settings.contactEmail}
                </a>
              ) : null}
              <Link
                href="/contact"
                className={`inline-flex min-h-11 items-center border border-hcx-cyan px-4 font-tech text-sm text-hcx-cyan transition hover:bg-hcx-cyan hover:text-[#020604] ${focusRing}`}
              >
                &gt; contact_us
              </Link>
            </div>
          </div>
        </div>

        <nav
          aria-label="Footer"
          className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-1 border-y border-hcx-border py-3"
        >
          {footerCompanyLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`inline-flex min-h-11 items-center font-tech text-[13px] text-hcx-text-secondary transition-colors hover:text-hcx-cyan ${focusRing}`}
            >
              ./{link.label.toLowerCase()}
            </Link>
          ))}
        </nav>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-tech text-xs text-hcx-text-secondary/80">
            &copy; {currentYear} {settings.siteName} · All rights reserved
          </p>
          <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-4">
            {footerLegalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex min-h-11 items-center text-sm text-hcx-text-secondary transition-colors hover:text-hcx-cyan ${focusRing}`}
              >
                {link.label}
              </Link>
            ))}
            <CookiePreferencesLink />
          </nav>
        </div>
      </div>
    </footer>
  );
}
