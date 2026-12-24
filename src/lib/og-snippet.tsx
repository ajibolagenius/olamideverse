import { ImageResponse } from "next/og";
import { ACCENTS, type AccentName } from "@/lib/accents";
import type { Snippet } from "@/lib/content-schema";
import { loadOgFonts } from "@/lib/og-fonts";
import { waveformBars } from "@/lib/waveform";

export const SNIPPET_OG_SIZE = { width: 1200, height: 630 };
export const SNIPPET_STORY_SIZE = { width: 1080, height: 1920 };

const CARBON = "#0E0D0C";
const STONE = "#F3EFE7";
const RULE = "#2B2723";
const MUTED = "#B8AFA2";
const SPOT = "#E8A800";

/** On ink, dark accents read as their tint (same rule as the pages). */
function onInk(name: AccentName) {
  const a = ACCENTS[name];
  return a.onSolid === "#181410" ? { solid: a.solid, onSolid: a.onSolid } : { solid: a.tint, onSolid: CARBON };
}

function Wordmark({ size }: { size: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", fontFamily: "Anton", fontSize: size, color: STONE }}>
      OLAMIDE
      <div style={{ display: "flex", marginLeft: 6, padding: "0 8px", background: SPOT, color: CARBON }}>VERSE</div>
    </div>
  );
}

export async function renderSnippetOgImage(
  snippet: Snippet,
  accentName: AccentName,
) {
  const { anton, archivo } = await loadOgFonts();
  const accent = onInk(accentName);
  const bars = waveformBars(snippet.waveformSeed, 42);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: CARBON,
          padding: 56,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `1px solid ${RULE}`,
            paddingBottom: 18,
          }}
        >
          <div
            style={{
              display: "flex",
              background: accent.solid,
              color: accent.onSolid,
              padding: "8px 16px",
              fontFamily: "Archivo",
              fontWeight: 700,
              fontSize: 20,
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            AUDIOGRAM · {snippet.year}
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Anton",
              fontSize: 38,
              lineHeight: 1,
              color: STONE,
              textTransform: "uppercase",
            }}
          >
            {snippet.track}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 5,
            height: 112,
            marginTop: 36,
          }}
        >
          {bars.map((h, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                width: 14,
                height: Math.round(h * 100),
                background: i % 5 === 0 ? accent.solid : STONE,
                opacity: i % 5 === 0 ? 1 : 0.48,
              }}
            />
          ))}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 34,
            fontFamily: "Anton",
            fontSize: 54,
            lineHeight: 1.12,
            color: STONE,
            maxWidth: 1050,
            textTransform: "uppercase",
          }}
        >
          “{snippet.quote}”
        </div>

        <div
          style={{
            display: "flex",
            marginTop: "auto",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: `1px solid ${RULE}`,
            paddingTop: 20,
            fontFamily: "Archivo",
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: 1.4,
            textTransform: "uppercase",
            color: MUTED,
          }}
        >
          <Wordmark size={30} />
          <div style={{ display: "flex" }}>
            {snippet.albumTitle} · Not affiliated with Olamide or YBNL Nation
          </div>
        </div>
      </div>
    ),
    {
      ...SNIPPET_OG_SIZE,
      fonts: [
        { name: "Anton", data: anton, style: "normal", weight: 400 },
        { name: "Archivo", data: archivo, style: "normal", weight: 700 },
      ],
    },
  );
}

/**
 * Vertical (9:16) Monograph Audiogram card for Instagram/WhatsApp/TikTok stories.
 */
export async function renderSnippetStoryImage(
  snippet: Snippet,
  accentName: AccentName,
) {
  const { anton, archivo } = await loadOgFonts();
  const accent = onInk(accentName);
  const bars = waveformBars(snippet.waveformSeed, 24);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: CARBON,
          padding: 72,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `1px solid ${RULE}`,
            paddingBottom: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              background: accent.solid,
              color: accent.onSolid,
              padding: "12px 22px",
              fontFamily: "Archivo",
              fontWeight: 700,
              fontSize: 24,
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            AUDIOGRAM · {snippet.year}
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Archivo",
              fontWeight: 700,
              fontSize: 20,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: MUTED,
            }}
          >
            {snippet.albumTitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontFamily: "Anton",
            fontSize: 52,
            lineHeight: 1,
            color: STONE,
            marginTop: 52,
            textTransform: "uppercase",
          }}
        >
          {snippet.track}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 10,
            height: 220,
            marginTop: 56,
          }}
        >
          {bars.map((h, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                width: 28,
                height: Math.round(h * 200),
                background: i % 3 === 0 ? accent.solid : STONE,
                opacity: i % 3 === 0 ? 1 : 0.48,
              }}
            />
          ))}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 64,
            fontFamily: "Anton",
            fontSize: 74,
            lineHeight: 1.1,
            color: STONE,
            textTransform: "uppercase",
          }}
        >
          “{snippet.quote}”
        </div>

        <div
          style={{
            display: "flex",
            marginTop: "auto",
            flexDirection: "column",
            gap: 16,
            borderTop: `1px solid ${RULE}`,
            paddingTop: 28,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              fontFamily: "Archivo",
              fontWeight: 700,
              fontSize: 26,
              letterSpacing: 1,
              textTransform: "uppercase",
              color: STONE,
            }}
          >
            <Wordmark size={44} />
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Archivo",
              fontSize: 18,
              letterSpacing: 0.5,
              color: MUTED,
            }}
          >
            Fan archive · Not affiliated with Olamide or YBNL Nation
          </div>
        </div>
      </div>
    ),
    {
      ...SNIPPET_STORY_SIZE,
      fonts: [
        { name: "Anton", data: anton, style: "normal", weight: 400 },
        { name: "Archivo", data: archivo, style: "normal", weight: 700 },
      ],
    },
  );
}
