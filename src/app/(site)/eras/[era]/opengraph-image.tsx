import { ImageResponse } from "next/og";
import { ACCENTS } from "@/lib/accents";
import { getEra, getEras } from "@/lib/content";
import { loadOgFonts } from "@/lib/og-fonts";

export const alt = "Era monograph cover — OlamideVerse";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getEras()).map((era) => ({ era: era.slug }));
}

const CARBON = "#0E0D0C";
const STONE = "#F3EFE7";
const RULE = "#2B2723";
const MUTED = "#B8AFA2";
const DANFO = "#E8A800";

export default async function Image({
  params,
}: {
  params: Promise<{ era: string }>;
}) {
  const era = await getEra((await params).era);
  const { anton, archivo } = await loadOgFonts();
  const fonts = [
    { name: "Anton", data: anton, style: "normal" as const, weight: 400 as const },
    { name: "Archivo", data: archivo, style: "normal" as const, weight: 700 as const },
  ];

  if (!era) {
    return new ImageResponse(
      <div style={{ display: "flex", width: "100%", height: "100%", background: CARBON }} />,
      { ...size, fonts },
    );
  }

  const accent = ACCENTS[era.accent];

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
          borderTop: `10px solid ${accent.solid}`,
        }}
      >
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
              background: accent.solid,
              color: accent.onSolid,
              fontFamily: "Archivo",
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: 2,
              textTransform: "uppercase",
              padding: "9px 18px",
            }}
          >
            CHAPTER {String(era.order).padStart(2, "0")} · {era.years}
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
            OLAMIDEVERSE MONOGRAPH
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontFamily: "Anton",
              fontSize: 112,
              lineHeight: 0.96,
              color: STONE,
              textTransform: "uppercase",
              maxWidth: 1020,
            }}
          >
            {era.title}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 22,
              maxWidth: 940,
              fontFamily: "Archivo",
              fontSize: 26,
              lineHeight: 1.38,
              color: MUTED,
            }}
          >
            {era.thesis}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: `1px solid ${RULE}`,
            paddingTop: 18,
            fontFamily: "Archivo",
            fontWeight: 700,
            fontSize: 17,
            letterSpacing: 1.5,
            textTransform: "uppercase",
            color: MUTED,
          }}
        >
          <div style={{ display: "flex" }}>
            Fan archive · Not affiliated with Olamide or YBNL Nation
          </div>
          <div style={{ display: "flex", color: DANFO }}>OV-2027</div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
