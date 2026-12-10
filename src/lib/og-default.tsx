import { ImageResponse } from "next/og";
import { loadOgFonts } from "@/lib/og-fonts";

export const OG_ALT =
  "OlamideVerse — the 2027 living monograph of Olamide's legacy";
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const CARBON = "#0E0D0C";
const STONE = "#F3EFE7";
const DANFO = "#E8A800";
const RULE = "#2B2723";
const MUTED = "#B8AFA2";

export type OgSection = {
  eyebrow: string;
  title: string;
  tagline: string;
};

/**
 * Shared 2027 Carbon Monograph Open Graph card.
 * Called with no args for the site root; called with a `section` for every
 * static/index route (`/` -> `/songs` -> `/fanzone/fans`).
 */
export async function renderDefaultOgImage(section?: OgSection) {
  const { anton, archivo } = await loadOgFonts();
  const fonts = [
    { name: "Anton", data: anton, style: "normal" as const, weight: 400 as const },
    { name: "Archivo", data: archivo, style: "normal" as const, weight: 700 as const },
  ];

  const topEyebrow = section ? section.eyebrow : "STUDIO MONOGRAPH · OV-2027";
  const headline = section ? section.title : null;
  const subcopy = section
    ? section.tagline
    : "The living archive of a Bariga upstart's rise — six eras, sixteen releases, and Lagos street linguistics.";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: CARBON,
          padding: 64,
          borderTop: `8px solid ${DANFO}`,
        }}
      >
        {/* Top Architectural Metadata Row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `1px solid ${RULE}`,
            paddingBottom: 20,
          }}
        >
          <div
            style={{
              display: "flex",
              background: DANFO,
              color: CARBON,
              fontFamily: "Archivo",
              fontWeight: 700,
              fontSize: 20,
              letterSpacing: 2,
              textTransform: "uppercase",
              padding: "8px 16px",
            }}
          >
            {topEyebrow}
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Archivo",
              fontWeight: 700,
              fontSize: 18,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: MUTED,
            }}
          >
            BARIGA 6.53°N · LONDON 51.50°N
          </div>
        </div>

        {/* Center Editorial Title */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {headline ? (
            <div
              style={{
                display: "flex",
                fontFamily: "Anton",
                fontSize: 108,
                lineHeight: 0.96,
                color: STONE,
                textTransform: "uppercase",
                maxWidth: 1020,
              }}
            >
              {headline}
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                fontFamily: "Anton",
                fontSize: 136,
                lineHeight: 0.92,
                color: STONE,
                textTransform: "uppercase",
              }}
            >
              <div style={{ display: "flex" }}>OLAMIDE</div>
              <div
                style={{
                  display: "flex",
                  background: DANFO,
                  color: CARBON,
                  padding: "0 16px",
                  marginLeft: 8,
                }}
              >
                VERSE
              </div>
            </div>
          )}

          <div
            style={{
              display: "flex",
              marginTop: 24,
              maxWidth: 920,
              fontFamily: "Archivo",
              fontSize: 28,
              lineHeight: 1.38,
              color: MUTED,
            }}
          >
            {subcopy}
          </div>
        </div>

        {/* Bottom Mandatory Archive Attribution */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: `1px solid ${RULE}`,
            paddingTop: 20,
            fontFamily: "Archivo",
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: 1.5,
            textTransform: "uppercase",
            color: MUTED,
          }}
        >
          <div style={{ display: "flex" }}>
            Fan archive · Not affiliated with Olamide or YBNL Nation
          </div>
          <div style={{ display: "flex", color: DANFO }}>OV-2027 EDITION</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
