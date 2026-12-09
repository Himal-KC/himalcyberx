export interface AuthorProfile {
  slug: string;
  name: string;
  initials: string;
  role: string;
  shortBio: string;
  bio: string[];
  /** Optional headshot path in /public, e.g. "/authors/himal-kc.jpg". */
  image: string | null;
  location: string;
  education: string;
  knowsAbout: string[];
  links: Array<{ label: string; href: string }>;
}

export const HIMAL_KC: AuthorProfile = {
  slug: "himal-kc",
  name: "Himal KC",
  initials: "HK",
  role: "Founder & Editor, HimalCyberX",
  shortBio:
    "Himal KC is the founder and editor of HimalCyberX and a Bachelor of Information Technology (Cyber Security) student at Kent Institute in Sydney. He reviews HimalCyberX research before publication and builds the platform himself.",
  bio: [
    "Himal KC is the founder and editor of HimalCyberX and is studying a Bachelor of Information Technology, majoring in Cyber Security, at Kent Institute in Sydney, Australia.",
    "He started HimalCyberX to turn new vulnerabilities, threat activity and attacker techniques into clear, practical guidance that defenders and learners can actually use, and to share hands-on labs for practising security skills safely.",
    "Alongside his studies he designs and builds the HimalCyberX platform himself, using Next.js, React, Node.js and Supabase. He reviews the site's research, tutorials and cyber labs before they are published.",
  ],
  image: "/authors/himal-kc-profile.jpg",
  location: "Sydney, Australia",
  education: "Bachelor of Information Technology (Cyber Security), Kent Institute",
  knowsAbout: [
    "Cybersecurity",
    "Threat intelligence",
    "Vulnerability analysis",
    "Web application security",
    "Web development",
  ],
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/kchimal" },
    { label: "GitHub", href: "https://github.com/Himal-KC" },
    { label: "Facebook", href: "https://www.facebook.com/himal.kc.33449138" },
    { label: "Liquid Society", href: "https://liquidsociety.co" },
  ],
};

export const AUTHORS: AuthorProfile[] = [HIMAL_KC];

/** The editor shown as reviewer on published research. */
export const SITE_EDITOR = HIMAL_KC;

export function authorPath(slug: string): string {
  return `/authors/${slug}`;
}

export function getAuthorBySlug(slug: string): AuthorProfile | null {
  return AUTHORS.find((author) => author.slug === slug) ?? null;
}
