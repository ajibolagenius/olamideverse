import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ACCENTS } from "@/lib/accents";
import { ALBUM_TYPE_LABEL, getAlbum, getAlbums, getEra } from "@/lib/content";
import { loadOgFonts } from "@/lib/og-fonts";
import { ALBUM_COVERS } from "@/lib/photos";

export const alt = "Album gatefold card — OlamideVerse";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getAlbums()).map((album) => ({ slug: album.slug }));
}

const CARBON = "#0E0D0C";
const STONE = "#F3EFE7";
const RULE = "#2B2723";
const MUTED = "#B8AFA2";

async function coverDataUri(slug: string) {
  const relPath = ALBUM_COVERS[slug];
  if (!relPath) return undefined;
  const file = relPath.replace(/^\//, "");
  const bytes = await readFile(join(process.cwd(), "public", file));
  const ext = file.split(".").pop() === "png" ? "png" : "jpeg";
  return `data:image/${ext};base64,${bytes.toString("base64")}`;
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const album = await getAlbum(slug);
  const { anton, archivo } = await loadOgFonts();
  const fonts = [
    { name: "Anton", data: anton, style: "normal" as const, weight: 400 as const },
    { name: "Archivo", data: archivo, style: "normal" as const, weight: 700 as const },
  ];

  if (!album) {
    return new ImageResponse(
      <div style={{ display: "flex", width: "100%", height: "100%", background: CARBON }} />,
      { ...size, fonts },
    );
  }

  const era = (await getEra(album.era))!;
  const accent = ACCENTS[era.accent];
  const cover = await coverDataUri(album.slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: CARBON,
          borderTop: `8px solid ${accent.solid}`,
        }}
      >
        <div
          style={{
            display: "flex",
            width: 500,
            height: "100%",
            borderRight: `1px solid ${RULE}`,
            ...(cover
              ? {}
              : {
                  background: `linear-gradient(160deg, ${accent.gradient[0]}, ${accent.gradient[1]})`,
                }),
          }}
        >
          {cover ? (
            <img
              src={cover}
              width={500}
              height={622}
              style={{ objectFit: "cover" }}
              alt=""
            />
          ) : (
            <div
              style={{
                display: "flex",
                width: "100%",
                height: "100%",
                alignItems: "center",
                justifyContent: "center",
                padding: 40,
                fontFamily: "Anton",
                fontSize: 56,
                textAlign: "center",
                color: STONE,
              }}
            >
              {album.title}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: 52,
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
                fontFamily: "Archivo",
                fontWeight: 700,
                fontSize: 18,
                letterSpacing: 1.5,
                textTransform: "uppercase",
                padding: "7px 14px",
              }}
            >
              ERA {String(era.order).padStart(2, "0")} · {era.title}
            </div>
            <div
              style={{
                display: "flex",
                fontFamily: "Archivo",
                fontWeight: 700,
                fontSize: 16,
                color: MUTED,
                letterSpacing: 1.5,
              }}
            >
              {album.year}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontFamily: "Anton",
                fontSize: 84,
                lineHeight: 1,
                color: STONE,
                textTransform: "uppercase",
                maxWidth: 590,
              }}
            >
              {album.title}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 22,
                fontFamily: "Archivo",
                fontWeight: 700,
                fontSize: 22,
                textTransform: "uppercase",
                letterSpacing: 1,
                color: MUTED,
              }}
            >
              {ALBUM_TYPE_LABEL[album.type]} ·{" "}
              {album.tracklist.length > 0
                ? `${album.tracklist.length} TRACKS`
                : "FULL RELEASE"}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: `1px solid ${RULE}`,
              paddingTop: 16,
              fontFamily: "Archivo",
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: 1.2,
              textTransform: "uppercase",
              color: MUTED,
            }}
          >
            <div style={{ display: "flex" }}>OlamideVerse · Fan Archive</div>
            <div style={{ display: "flex", color: "#E8A800" }}>Not Affiliated</div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
