import "server-only";

import { ImageResponse } from "next/og";
import sharp from "sharp";

/*
 * Infographic-style covers. The AI image model paints only the artwork (it
 * cannot spell), and the headline, category and key numbers are typeset here,
 * so every word on the cover is exact and comes from the checked article.
 */

const WIDTH = 1536;
const HEIGHT = 864;

export interface CoverStat {
  value: string;
  label: string;
}

export interface CoverText {
  typeLabel: string;
  category: string;
  headline: string;
  subtitle: string | null;
  stats: CoverStat[];
}

async function loadGoogleFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(cssUrl, { signal: AbortSignal.timeout(8000) })).text();
    const fontUrl = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!fontUrl) return null;
    const response = await fetch(fontUrl, { signal: AbortSignal.timeout(8000) });
    return response.ok ? await response.arrayBuffer() : null;
  } catch {
    return null;
  }
}

function headlineSize(text: string): number {
  if (text.length <= 16) return 100;
  if (text.length <= 24) return 86;
  if (text.length <= 34) return 72;
  return 60;
}

/** Composites the typeset cover over the generated artwork. Returns a PNG buffer. */
export async function composeCover(artwork: Buffer, text: CoverText): Promise<Buffer> {
  const background = await sharp(artwork).resize(WIDTH, HEIGHT, { fit: "cover" }).jpeg({ quality: 90 }).toBuffer();
  const backgroundUrl = `data:image/jpeg;base64,${background.toString("base64")}`;

  const headline = text.headline.toUpperCase();
  const stats = text.stats.slice(0, 4);
  const allText = [headline, text.subtitle ?? "", text.category, text.typeLabel, "HIMALCYBERX.COM", ...stats.flatMap((s) => [s.value, s.label.toUpperCase()])].join(" ");
  const [bold, regular, mono] = await Promise.all([
    loadGoogleFont("Space Grotesk", 700, allText),
    loadGoogleFont("Space Grotesk", 500, allText),
    loadGoogleFont("JetBrains Mono", 600, allText),
  ]);
  const fonts = [
    bold ? { name: "Display", data: bold, weight: 700 as const, style: "normal" as const } : null,
    regular ? { name: "Body", data: regular, weight: 500 as const, style: "normal" as const } : null,
    mono ? { name: "Mono", data: mono, weight: 600 as const, style: "normal" as const } : null,
  ].filter((font): font is NonNullable<typeof font> => font !== null);

  const green = "#00ff8c";
  // Split the headline so the last part can be highlighted in green.
  const words = headline.split(/\s+/).filter(Boolean);
  const splitAt = words.length <= 2 ? words.length - 1 : Math.ceil(words.length / 2);
  const lead = words.slice(0, splitAt).join(" ");
  const accent = words.slice(splitAt).join(" ");
  const size = headlineSize(headline);

  // Layout notes: site cards crop the cover to about 2.4:1 and put a category
  // chip over the top-left corner, so all text sits in the right half, inside
  // the vertical band that survives the crop (roughly y 140-720).
  const left = 760;
  const response = new ImageResponse(
    (
      <div style={{ width: WIDTH, height: HEIGHT, display: "flex", position: "relative", background: "#030805" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={backgroundUrl} width={WIDTH} height={HEIGHT} style={{ position: "absolute", top: 0, left: 0, width: WIDTH, height: HEIGHT, objectFit: "cover" }} />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: WIDTH,
            height: HEIGHT,
            display: "flex",
            backgroundImage:
              "linear-gradient(90deg, rgba(3,8,5,0.05) 0%, rgba(3,8,5,0.35) 35%, rgba(3,8,5,0.92) 52%, rgba(3,8,5,0.97) 100%)",
          }}
        />
        {/* soft green glow behind the text column */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 600,
            width: 936,
            height: HEIGHT,
            display: "flex",
            backgroundImage: "radial-gradient(circle at 70% 45%, rgba(0,255,140,0.10), rgba(0,255,140,0) 60%)",
          }}
        />
        {/* divider between artwork and text */}
        <div style={{ position: "absolute", top: 150, left: left - 48, width: 3, height: 560, display: "flex", backgroundImage: `linear-gradient(180deg, rgba(0,255,140,0), ${green}, rgba(0,255,140,0))` }} />

        <div style={{ position: "absolute", left, top: 150, width: 700, height: 570, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: "Mono", fontSize: 20, letterSpacing: 4 }}>
              <div style={{ display: "flex", alignItems: "center", color: green }}>
                <div style={{ width: 12, height: 12, borderRadius: 6, background: green, marginRight: 14, display: "flex", boxShadow: "0 0 12px #00ff8c" }} />
                {`${text.typeLabel.toUpperCase()}  //  ${text.category.toUpperCase()}`.slice(0, 40)}
              </div>
              <div style={{ display: "flex", fontSize: 16, color: "rgba(232,255,243,0.5)" }}>HIMALCYBERX</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", marginTop: 26, fontFamily: "Display", fontWeight: 700, fontSize: size, lineHeight: 0.98, letterSpacing: -2 }}>
              <div style={{ display: "flex", color: "#ffffff" }}>{lead}</div>
              {accent ? <div style={{ display: "flex", color: green, textShadow: "0 0 30px rgba(0,255,140,0.45)" }}>{accent}</div> : null}
            </div>
            {text.subtitle ? (
              <div style={{ display: "flex", marginTop: 22, fontFamily: "Body", fontSize: 27, lineHeight: 1.32, color: "#c9f5df", maxWidth: 680 }}>
                {text.subtitle}
              </div>
            ) : null}
          </div>

          {stats.length > 0 ? (
            <div style={{ display: "flex" }}>
              {stats.slice(0, 3).map((stat, index) => (
                <div
                  key={`${stat.value}-${stat.label}`}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    width: 220,
                    marginRight: index < 2 ? 14 : 0,
                    padding: "16px 18px",
                    borderLeft: `3px solid ${green}`,
                    background: "rgba(0,255,140,0.07)",
                  }}
                >
                  <div style={{ display: "flex", fontFamily: "Display", fontWeight: 700, fontSize: stat.value.length > 7 ? 32 : 42, color: "#ffffff", lineHeight: 1.05 }}>
                    {stat.value}
                  </div>
                  <div style={{ display: "flex", marginTop: 8, fontFamily: "Mono", fontSize: 14, letterSpacing: 1.5, lineHeight: 1.3, color: "#8fbfa6" }}>
                    {stat.label.toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "flex" }} />
          )}
        </div>

      </div>
    ),
    { width: WIDTH, height: HEIGHT, ...(fonts.length > 0 ? { fonts } : {}) },
  );

  return Buffer.from(await response.arrayBuffer());
}

/** Keeps only cover numbers that appear in the article or its sources. */
export function verifiedCoverStats(stats: CoverStat[] | undefined, evidence: string): CoverStat[] {
  const haystack = evidence.toLowerCase().replace(/\s+/g, " ");
  return (stats ?? [])
    .map((stat) => ({ value: stat.value.trim().slice(0, 12), label: stat.label.trim().slice(0, 32) }))
    .filter((stat) => stat.value && stat.label)
    .filter((stat) => {
      const core = stat.value.toLowerCase().replace(/[^a-z0-9.,%$]/g, "");
      const digits = core.match(/[\d][\d.,]*/)?.[0];
      if (digits) return haystack.includes(digits.replace(/[.,]$/, ""));
      return core.length > 1 && haystack.includes(stat.value.toLowerCase());
    })
    .slice(0, 4);
}
