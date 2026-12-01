import { HIMALCYBERX_SITE_URL } from "@/lib/email/constants";

export const HIMALCYBERX_EMAIL_LOGO_URL =
  "https://himalcyberx.com/brand/hcx-email-logo.png";

export const HIMALCYBERX_EMAIL_SIGNATURE_BANNER_URL =
  "https://himalcyberx.com/brand/himalcyberx-email-signature.png";

export const HIMALCYBERX_EMAIL_LOGO_SIZE_PX = 60;

export const EMAIL_BRAND = {
  siteName: "HimalCyberX",
  tagline: "Cybersecurity Research & Learning",
  signatureTagline: "Threat Intelligence • Tutorials • Cyber Labs",
  siteUrl: HIMALCYBERX_SITE_URL,
  colors: {
    pageBg: "#0B0A16",
    cardBg: "#17142C",
    cardBorder: "rgba(169,163,199,0.18)",
    divider: "rgba(169,163,199,0.12)",
    text: "#f4f7fb",
    textMuted: "#A9A3C7",
    textSubtle: "#6E6890",
    accent: "#9D8CFF",
    accentDark: "#0B0A16",
    success: "#4FE3C1",
    signatureBg: "#110F20",
  },
  fonts: {
    base: "Arial,Helvetica,sans-serif",
    mono: "Consolas,Monaco,'Courier New',monospace",
  },
  layout: {
    maxWidth: 600,
    contentPadding: "28px 32px",
  },
} as const;
