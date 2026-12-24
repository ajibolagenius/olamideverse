import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { loadOgFonts } from "@/lib/og-fonts";
import { ALBUM_COVERS } from "@/lib/photos";

export const OG_ALT = "OlamideVerse — a fan archive of Olamide's career, era by era";
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const INK = "#0E0D0C";
const PAPER = "#F3EFE7";
const SPOT = "#E8A800";
const RULE = "#2B2723";
const MUTED = "#B8AFA2";

export type OgSection = {
  eyebrow: string;
  title: string;
  /** Second display line in the spot colour, as on the page hero. */
  spotLine?: string;
  tagline: string;
  /** data: URI for a record sleeve shown on the right (album, era). */
  cover?: string;
  /** Accent for the tag chip and spot line (era colour). */
  spot?: string;
  spotInk?: string;
  stats?: { label: string; value: string }[];
};

/** Reads a local album cover into a data: URI for ImageResponse. */
export async function coverDataUri(slug: string): Promise<string | undefined> {
  const rel = ALBUM_COVERS[slug];
  if (!rel) return undefined;
  const file = rel.replace(/^\//, "");
  try {
    const bytes = await readFile(join(process.cwd(), "public", file));
    return `data:image/${file.endsWith(".png") ? "png" : "jpeg"};base64,${bytes.toString("base64")}`;
  } catch {
    return undefined;
  }
}

// ponytail: length-stepped sizes, not measured; tune here if a title clips.
function titleSize(text: string, narrow: boolean) {
  const n = text.length;
  const base = n <= 10 ? 132 : n <= 16 ? 108 : n <= 24 ? 84 : 64;
  return narrow ? Math.round(base * 0.8) : base;
}

/**
 * The one OG card, matching the home hero: tag chip, Anton title with a spot
 * second line, ruled blurb, optional sleeve + stats, wordmark and disclaimer.
 * No args = the site card.
 */
export async function renderDefaultOgImage(section?: OgSection) {
  const { anton, archivo } = await loadOgFonts();
  const fonts = [
    { name: "Anton", data: anton, style: "normal" as const, weight: 400 as const },
    { name: "Archivo", data: archivo, style: "normal" as const, weight: 700 as const },
  ];
  const s: OgSection = section ?? {
    eyebrow: "The archive",
    title: "Olamide",
    spotLine: "Bariga to the empire",
    tagline: "Six eras, sixteen releases and the street lingo around them. A fan archive, embeds only.",
  };
  const spot = s.spot ?? SPOT;
  const spotInk = s.spotInk ?? INK;
  const narrow = Boolean(s.cover);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: INK, padding: "52px 60px" }}>
        <div style={{ display: "flex", flex: 1, gap: 48 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex" }}>
              <div
                style={{
                  display: "flex",
                  background: spot,
                  color: spotInk,
                  fontFamily: "Archivo",
                  fontSize: 20,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                  padding: "6px 14px",
                }}
              >
                {s.eyebrow}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 28,
                fontFamily: "Anton",
                fontSize: titleSize(s.title, narrow),
                lineHeight: 0.9,
                color: PAPER,
                textTransform: "uppercase",
              }}
            >
              {s.title}
            </div>
            {s.spotLine ? (
              <div
                style={{
                  display: "flex",
                  marginTop: 6,
                  fontFamily: "Anton",
                  fontSize: Math.round(titleSize(s.spotLine, narrow) * 0.55),
                  lineHeight: 0.95,
                  color: spot === SPOT ? SPOT : PAPER,
                  textTransform: "uppercase",
                }}
              >
                {s.spotLine}
              </div>
            ) : null}
            <div
              style={{
                display: "flex",
                marginTop: 26,
                paddingLeft: 18,
                borderLeft: `3px solid ${spot}`,
                maxWidth: narrow ? 620 : 860,
                fontFamily: "Archivo",
                fontSize: 26,
                lineHeight: 1.35,
                color: MUTED,
              }}
            >
              {s.tagline}
            </div>
          </div>
          {s.cover ? (
            <div style={{ display: "flex", alignItems: "center", position: "relative", width: 380 }}>
              <div
                style={{
                  display: "flex",
                  position: "absolute",
                  right: 0,
                  width: 300,
                  height: 300,
                  borderRadius: 150,
                  background: "#1a1816",
                  border: `1px solid ${RULE}`,
                }}
              >
                <div style={{ display: "flex", margin: "auto", width: 70, height: 70, borderRadius: 35, background: spot }} />
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.cover} width={320} height={320} alt="" style={{ position: "relative", border: `1px solid ${RULE}` }} />
            </div>
          ) : null}
        </div>

        {s.stats?.length ? (
          <div style={{ display: "flex", borderTop: `1px solid ${RULE}`, borderLeft: `1px solid ${RULE}`, marginTop: 24 }}>
            {s.stats.map((st) => (
              <div key={st.label} style={{ display: "flex", flexDirection: "column", flex: 1, padding: "12px 18px", borderRight: `1px solid ${RULE}`, borderBottom: `1px solid ${RULE}` }}>
                <div style={{ display: "flex", fontFamily: "Archivo", fontSize: 15, letterSpacing: 2, textTransform: "uppercase", color: MUTED }}>{st.label}</div>
                <div style={{ display: "flex", fontFamily: "Anton", fontSize: 34, color: PAPER, textTransform: "uppercase" }}>{st.value}</div>
              </div>
            ))}
          </div>
        ) : null}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 24,
            paddingTop: 18,
            borderTop: `1px solid ${RULE}`,
            fontFamily: "Archivo",
            fontSize: 17,
            letterSpacing: 1.5,
            textTransform: "uppercase",
            color: MUTED,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", fontFamily: "Anton", fontSize: 30, letterSpacing: 0, color: PAPER }}>
            OLAMIDE
            <div style={{ display: "flex", marginLeft: 6, padding: "0 8px", background: SPOT, color: INK }}>VERSE</div>
          </div>
          <div style={{ display: "flex" }}>Fan archive · Not affiliated with Olamide or YBNL Nation</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
