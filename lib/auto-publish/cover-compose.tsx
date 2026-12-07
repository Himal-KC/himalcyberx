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
  if (text.length <= 22) return 104;
  if (text.length <= 32) return 88;
  if (text.length <= 44) return 74;
  return 62;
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
              "linear-gradient(90deg, rgba(3,8,5,0.97) 0%, rgba(3,8,5,0.9) 38%, rgba(3,8,5,0.45) 66%, rgba(3,8,5,0.08) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: WIDTH,
            height: 300,
            display: "flex",
            backgroundImage: "linear-gradient(0deg, rgba(3,8,5,0.95) 0%, rgba(3,8,5,0) 100%)",
          }}
        />
        {/* thin frame + corner marks */}
        <div style={{ position: "absolute", top: 28, left: 28, right: 28, bottom: 28, display: "flex", border: "1px solid rgba(0,255,140,0.22)" }} />
        <div style={{ position: "absolute", top: 26, left: 26, width: 34, height: 34, display: "flex", borderTop: `4px solid ${green}`, borderLeft: `4px solid ${green}` }} />
        <div style={{ position: "absolute", bottom: 26, right: 26, width: 34, height: 34, display: "flex", borderBottom: `4px solid ${green}`, borderRight: `4px solid ${green}` }} />

        {/* type tag, top right (top left is covered by the site's category chip) */}
        <div style={{ position: "absolute", top: 64, right: 72, display: "flex", alignItems: "center", fontFamily: "Mono", fontSize: 22, letterSpacing: 4, color: green }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: green, marginRight: 14, display: "flex" }} />
          {text.typeLabel.toUpperCase()}
        </div>

        <div style={{ position: "absolute", left: 88, top: 150, width: 940, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "Mono", fontSize: 22, letterSpacing: 3, color: "#8fbfa6" }}>
            {`// ${text.category.toUpperCase()}`}
          </div>
          <div style={{ display: "flex", width: 120, height: 6, background: green, marginTop: 22, marginBottom: 26 }} />
          <div
            style={{
              display: "flex",
              fontFamily: "Display",
              fontWeight: 700,
              fontSize: headlineSize(headline),
              lineHeight: 1.0,
              letterSpacing: -2,
              color: "#ffffff",
            }}
          >
            {headline}
          </div>
          {text.subtitle ? (
            <div style={{ display: "flex", marginTop: 26, fontFamily: "Body", fontSize: 32, lineHeight: 1.3, color: "#c9f5df", maxWidth: 860 }}>
              {text.subtitle}
            </div>
          ) : null}
        </div>

        {stats.length > 0 ? (
          <div style={{ position: "absolute", left: 88, bottom: 76, display: "flex" }}>
            {stats.map((stat) => (
              <div
                key={`${stat.value}-${stat.label}`}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  width: 238,
                  marginRight: 18,
                  padding: "18px 20px",
                  border: "1px solid rgba(0,255,140,0.45)",
                  background: "rgba(0,20,10,0.78)",
                }}
              >
                <div style={{ display: "flex", fontFamily: "Display", fontWeight: 700, fontSize: stat.value.length > 7 ? 34 : 46, color: green, lineHeight: 1.05 }}>
                  {stat.value}
                </div>
                <div style={{ display: "flex", marginTop: 10, fontFamily: "Mono", fontSize: 15, letterSpacing: 1.5, lineHeight: 1.3, color: "#a3d9bd" }}>
                  {stat.label.toUpperCase()}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <div style={{ position: "absolute", right: 72, bottom: 66, display: "flex", fontFamily: "Mono", fontSize: 22, letterSpacing: 3, color: "#e8fff3" }}>
          HIMALCYBERX.COM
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
