import { ImageResponse } from "next/og";
import { BADGES } from "@/lib/fanzone/badges";
import { getFanByHandle, getFanStats } from "@/lib/fanzone/queries";
import { loadOgFonts } from "@/lib/og-fonts";

export const alt = "Public fan profile — OlamideVerse";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CARBON = "#0E0D0C";
const STONE = "#F3EFE7";
const DANFO = "#E8A800";
const PANEL = "#161412";
const RULE = "#2B2723";
const MUTED = "#B8AFA2";

export default async function Image({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { anton, archivo } = await loadOgFonts();
  const fonts = [
    { name: "Anton", data: anton, style: "normal" as const, weight: 400 as const },
    { name: "Archivo", data: archivo, style: "normal" as const, weight: 700 as const },
  ];

  const fan = await getFanByHandle(decodeURIComponent((await params).handle));

  if (!fan) {
    return new ImageResponse(
      <div style={{ display: "flex", width: "100%", height: "100%", background: CARBON }} />,
      { ...size, fonts },
    );
  }

  const stats = await getFanStats(fan.id);
  const earned = BADGES.filter((b) => b.earned(stats)).length;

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
              fontSize: 22,
              letterSpacing: 2,
              textTransform: "uppercase",
              padding: "8px 16px",
            }}
          >
            OLAMIDEVERSE · FAN ZONE PROFILE
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Archivo",
              fontWeight: 700,
              fontSize: 18,
              color: MUTED,
              letterSpacing: 1.5,
            }}
          >
            OV-2027 ARCHIVE CARD
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontFamily: "Anton",
              fontSize: 96,
              lineHeight: 1.02,
              color: STONE,
              maxWidth: 1000,
            }}
          >
            @{fan.handle}
          </div>
          <div style={{ display: "flex", marginTop: 28, gap: 20 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                background: PANEL,
                border: `1px solid ${RULE}`,
                padding: "16px 28px",
              }}
            >
              <div style={{ display: "flex", fontFamily: "Anton", fontSize: 44, color: DANFO }}>
                {stats.longestStreak}
              </div>
              <div
                style={{
                  display: "flex",
                  fontFamily: "Archivo",
                  fontSize: 18,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  color: MUTED,
                }}
              >
                day best streak
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                background: PANEL,
                border: `1px solid ${RULE}`,
                padding: "16px 28px",
              }}
            >
              <div style={{ display: "flex", fontFamily: "Anton", fontSize: 44, color: DANFO }}>
                {earned}/{BADGES.length}
              </div>
              <div
                style={{
                  display: "flex",
                  fontFamily: "Archivo",
                  fontSize: 18,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  color: MUTED,
                }}
              >
                stamps earned
              </div>
            </div>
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
            letterSpacing: 1.4,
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
