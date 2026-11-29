import { ImageResponse } from "next/og";
import fs from "node:fs";
import path from "node:path";

// Share cards match the site: warm paper with a dot grid, Cormorant Garamond
// for display type, Crimson Pro for text, and the biped from the homepage.
// Static woff files because the OG renderer can't read woff2 or variable fonts.

const font = (file: string) => fs.readFileSync(path.join(process.cwd(), "public/fonts", file));
const cormorantLight = font("Cormorant/CormorantGaramond-Light.woff");
const cormorantItalic = font("Cormorant/CormorantGaramond-Italic.woff");
const crimsonRegular = font("CrimsonPro/CrimsonPro-Regular.woff");
const crimsonItalic = font("CrimsonPro/CrimsonPro-Italic.woff");

// A still of the homepage biped (387 × 504, transparent), same pose as the hero.
const bipedDataUri = `data:image/png;base64,${fs
  .readFileSync(path.join(process.cwd(), "public/models/biped-og.png"))
  .toString("base64")}`;

const PAPER = "#fdfbf7";
const INK = "#1a1a1a";
const SOFT = "#4a4640";
const MUTED = "#6b6b6b";
const ACCENT = "#8b7355";
const ACCENT_LIGHT = "#b09a7e";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

type OgProps = {
  kicker?: string;
  title: string;
  description?: string;
};

export function renderOgImage({ kicker, title, description }: OgProps) {
  const titleSize = title.length > 64 ? 58 : title.length > 34 ? 72 : 104;
  const desc =
    description && description.length > 150
      ? `${description.slice(0, 147).trimEnd()}…`
      : description;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          backgroundColor: PAPER,
          backgroundImage: "radial-gradient(circle at center, rgba(120,112,100,0.26) 1.4px, transparent 2px)",
          backgroundSize: "30px 30px",
          padding: "40px 80px 40px 64px",
          fontFamily: "Crimson Pro",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            width: 360,
            height: 520,
            flexShrink: 0,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={bipedDataUri} width={340} height={443} alt="" />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flex: 1,
            paddingLeft: 56,
          }}
        >
          {kicker ? (
            <div
              style={{
                display: "flex",
                fontFamily: "Cormorant Garamond",
                fontStyle: "italic",
                fontSize: 32,
                letterSpacing: 0.6,
                color: ACCENT,
                marginBottom: 6,
              }}
            >
              {kicker}
            </div>
          ) : null}

          <div
            style={{
              display: "flex",
              fontFamily: "Cormorant Garamond",
              fontWeight: 300,
              fontSize: titleSize,
              color: INK,
              lineHeight: 1.1,
              letterSpacing: titleSize > 90 ? 5 : 1,
            }}
          >
            {title}
          </div>

          {/* The site's hairline rule, in place of a border. */}
          <div
            style={{
              display: "flex",
              width: 60,
              height: 1.5,
              backgroundColor: ACCENT_LIGHT,
              marginTop: 28,
              marginBottom: 26,
            }}
          />

          {desc ? (
            <div
              style={{
                display: "flex",
                fontStyle: "italic",
                fontSize: 30,
                color: SOFT,
                lineHeight: 1.45,
              }}
            >
              {desc}
            </div>
          ) : null}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              marginTop: 34,
              fontSize: 25,
              color: MUTED,
            }}
          >
            <span>tarat.space</span>
            <span style={{ color: ACCENT_LIGHT }}>·</span>
            <span style={{ fontStyle: "italic" }}>@tarat_211</span>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Cormorant Garamond", data: cormorantLight, weight: 300 as const, style: "normal" as const },
        { name: "Cormorant Garamond", data: cormorantItalic, weight: 400 as const, style: "italic" as const },
        { name: "Crimson Pro", data: crimsonRegular, weight: 400 as const, style: "normal" as const },
        { name: "Crimson Pro", data: crimsonItalic, weight: 400 as const, style: "italic" as const },
      ],
    }
  );
}
