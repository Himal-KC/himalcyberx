import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono, Instrument_Serif, JetBrains_Mono, Source_Serif_4 } from "next/font/google";
import { ConsentRoot } from "@/components/consent/ConsentRoot";
import { VercelWebAnalytics } from "@/components/analytics/VercelWebAnalytics";
import { buildRootMetadata } from "@/lib/seo/metadata";
import { getGaMeasurementId } from "@/lib/analytics/ga";
import { GOOGLE_CONSENT_DEFAULTS_SCRIPT } from "@/lib/consent/google-consent";
import { getSiteSettings } from "@/lib/settings/site-settings";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildRootMetadata(settings);
}

export default function RootLayout({ children }: { children: ReactNode }) {
  const measurementId = getGaMeasurementId();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable} ${sourceSerif.variable} h-full antialiased`}
    >
      <head>
        {measurementId ? (
          <script
            dangerouslySetInnerHTML={{ __html: GOOGLE_CONSENT_DEFAULTS_SCRIPT }}
          />
        ) : null}
      </head>
      <body className="min-h-full flex flex-col bg-hcx-bg text-hcx-text">
        <ConsentRoot>{children}</ConsentRoot>
        <VercelWebAnalytics />
      </body>
    </html>
  );
}
