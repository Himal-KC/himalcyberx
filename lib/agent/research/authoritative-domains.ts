import "server-only";

import type { AgentSourceType } from "@/lib/supabase/types";

export interface AuthoritativeDomainRule {
  domain: string;
  publisher: string;
  sourceType: AgentSourceType;
  priority: number;
}

/** Lower priority number = higher authority. */
export const AUTHORITATIVE_DOMAIN_RULES: AuthoritativeDomainRule[] = [
  { domain: "nvd.nist.gov", publisher: "NIST NVD", sourceType: "official", priority: 1 },
  { domain: "cve.org", publisher: "CVE Program", sourceType: "official", priority: 2 },
  { domain: "cisa.gov", publisher: "CISA", sourceType: "official", priority: 3 },
  { domain: "cyber.gov.au", publisher: "Australian Cyber Security Centre", sourceType: "official", priority: 4 },
  { domain: "nist.gov", publisher: "NIST", sourceType: "official", priority: 5 },
  { domain: "msrc.microsoft.com", publisher: "Microsoft Security Response Center", sourceType: "official", priority: 6 },
  { domain: "microsoft.com", publisher: "Microsoft", sourceType: "official", priority: 7 },
  { domain: "security.googleblog.com", publisher: "Google Security Blog", sourceType: "official", priority: 8 },
  { domain: "cloud.google.com", publisher: "Google Cloud", sourceType: "official", priority: 9 },
  { domain: "mandiant.com", publisher: "Mandiant", sourceType: "primary", priority: 10 },
  { domain: "talosintelligence.com", publisher: "Cisco Talos", sourceType: "primary", priority: 11 },
  { domain: "unit42.paloaltonetworks.com", publisher: "Unit 42", sourceType: "primary", priority: 12 },
  { domain: "crowdstrike.com", publisher: "CrowdStrike", sourceType: "primary", priority: 13 },
  { domain: "cloudflare.com", publisher: "Cloudflare", sourceType: "primary", priority: 14 },
  { domain: "docs.github.com", publisher: "GitHub", sourceType: "official", priority: 15 },
  { domain: "github.com", publisher: "GitHub", sourceType: "official", priority: 16 },
  { domain: "google.com", publisher: "Google", sourceType: "primary", priority: 17 },
  // Government and standards bodies
  { domain: "ncsc.gov.uk", publisher: "UK National Cyber Security Centre", sourceType: "official", priority: 18 },
  { domain: "enisa.europa.eu", publisher: "ENISA", sourceType: "official", priority: 19 },
  { domain: "cyber.gc.ca", publisher: "Canadian Centre for Cyber Security", sourceType: "official", priority: 20 },
  { domain: "fidoalliance.org", publisher: "FIDO Alliance", sourceType: "official", priority: 21 },
  { domain: "owasp.org", publisher: "OWASP", sourceType: "official", priority: 22 },
  { domain: "attack.mitre.org", publisher: "MITRE ATT&CK", sourceType: "official", priority: 23 },
  { domain: "first.org", publisher: "FIRST", sourceType: "official", priority: 24 },
  // Vendor security advisories and documentation
  { domain: "security.paloaltonetworks.com", publisher: "Palo Alto Networks", sourceType: "official", priority: 25 },
  { domain: "sec.cloudapps.cisco.com", publisher: "Cisco", sourceType: "official", priority: 26 },
  { domain: "fortiguard.com", publisher: "Fortinet FortiGuard", sourceType: "official", priority: 27 },
  { domain: "support.citrix.com", publisher: "Citrix", sourceType: "official", priority: 28 },
  { domain: "forums.ivanti.com", publisher: "Ivanti", sourceType: "official", priority: 29 },
  { domain: "support.broadcom.com", publisher: "Broadcom VMware", sourceType: "official", priority: 30 },
  { domain: "oracle.com", publisher: "Oracle", sourceType: "official", priority: 31 },
  { domain: "aws.amazon.com", publisher: "AWS", sourceType: "official", priority: 32 },
  { domain: "support.apple.com", publisher: "Apple", sourceType: "official", priority: 33 },
  { domain: "chromereleases.googleblog.com", publisher: "Google Chrome Releases", sourceType: "official", priority: 34 },
  { domain: "wordfence.com", publisher: "Wordfence", sourceType: "primary", priority: 35 },
  // Threat research teams
  { domain: "welivesecurity.com", publisher: "ESET Research", sourceType: "primary", priority: 36 },
  { domain: "securelist.com", publisher: "Kaspersky Securelist", sourceType: "primary", priority: 37 },
  { domain: "news.sophos.com", publisher: "Sophos X-Ops", sourceType: "primary", priority: 38 },
  { domain: "proofpoint.com", publisher: "Proofpoint", sourceType: "primary", priority: 39 },
  { domain: "rapid7.com", publisher: "Rapid7", sourceType: "primary", priority: 40 },
  { domain: "huntress.com", publisher: "Huntress", sourceType: "primary", priority: 41 },
  { domain: "watchtowr.com", publisher: "watchTowr Labs", sourceType: "primary", priority: 42 },
  // Reputable security newsrooms (context and timeline; secondary reporting)
  { domain: "bleepingcomputer.com", publisher: "BleepingComputer", sourceType: "secondary", priority: 60 },
  { domain: "securityweek.com", publisher: "SecurityWeek", sourceType: "secondary", priority: 61 },
  { domain: "therecord.media", publisher: "The Record", sourceType: "secondary", priority: 62 },
  { domain: "krebsonsecurity.com", publisher: "Krebs on Security", sourceType: "secondary", priority: 63 },
  { domain: "darkreading.com", publisher: "Dark Reading", sourceType: "secondary", priority: 64 },
  { domain: "thehackernews.com", publisher: "The Hacker News", sourceType: "secondary", priority: 65 },
  { domain: "helpnetsecurity.com", publisher: "Help Net Security", sourceType: "secondary", priority: 66 },
  { domain: "cyberscoop.com", publisher: "CyberScoop", sourceType: "secondary", priority: 67 },
  { domain: "theregister.com", publisher: "The Register", sourceType: "secondary", priority: 68 },
  { domain: "infosecurity-magazine.com", publisher: "Infosecurity Magazine", sourceType: "secondary", priority: 69 },
  // Official documentation for tools used in tutorials and labs.
  { domain: "wireshark.org", publisher: "Wireshark", sourceType: "official", priority: 8 },
  { domain: "nmap.org", publisher: "Nmap", sourceType: "official", priority: 8 },
  { domain: "openssh.com", publisher: "OpenSSH", sourceType: "official", priority: 8 },
  { domain: "man7.org", publisher: "Linux man-pages", sourceType: "official", priority: 8 },
  { domain: "kernel.org", publisher: "Linux kernel", sourceType: "official", priority: 8 },
  { domain: "splunk.com", publisher: "Splunk", sourceType: "official", priority: 8 },
  { domain: "elastic.co", publisher: "Elastic", sourceType: "official", priority: 8 },
  { domain: "zeek.org", publisher: "Zeek", sourceType: "official", priority: 8 },
  { domain: "suricata.io", publisher: "Suricata", sourceType: "official", priority: 8 },
  { domain: "ubuntu.com", publisher: "Ubuntu", sourceType: "official", priority: 8 },
  { domain: "redhat.com", publisher: "Red Hat", sourceType: "official", priority: 8 },
  { domain: "debian.org", publisher: "Debian", sourceType: "official", priority: 8 },
  { domain: "kali.org", publisher: "Kali Linux", sourceType: "official", priority: 8 },
  { domain: "volatilityfoundation.org", publisher: "Volatility Foundation", sourceType: "official", priority: 8 },
  { domain: "sleuthkit.org", publisher: "The Sleuth Kit", sourceType: "official", priority: 8 },
  { domain: "portswigger.net", publisher: "PortSwigger", sourceType: "official", priority: 8 },
  { domain: "sans.org", publisher: "SANS Institute", sourceType: "primary", priority: 8 },
];

export const AUTHORITATIVE_SEARCH_DOMAINS = AUTHORITATIVE_DOMAIN_RULES.map(
  (rule) => rule.domain,
);

export function extractHostname(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

export function isValidResearchUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function normalizeResearchUrl(url: string): string | null {
  if (!isValidResearchUrl(url)) {
    return null;
  }

  try {
    const parsed = new URL(url);
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return null;
  }
}

export function matchAuthoritativeDomain(
  url: string,
): AuthoritativeDomainRule | null {
  const hostname = extractHostname(url);
  if (!hostname) {
    return null;
  }

  let best: AuthoritativeDomainRule | null = null;

  for (const rule of AUTHORITATIVE_DOMAIN_RULES) {
    if (hostname === rule.domain || hostname.endsWith(`.${rule.domain}`)) {
      if (!best || rule.priority < best.priority) {
        best = rule;
      }
    }
  }

  return best;
}

export function isAuthoritativeUrl(url: string): boolean {
  return matchAuthoritativeDomain(url) !== null;
}

export function compareSourceAuthority(
  leftUrl: string,
  rightUrl: string,
): number {
  const left = matchAuthoritativeDomain(leftUrl);
  const right = matchAuthoritativeDomain(rightUrl);

  if (left && right) {
    return left.priority - right.priority;
  }

  if (left) {
    return -1;
  }

  if (right) {
    return 1;
  }

  return 0;
}
