import { ACCENTS } from "@/lib/accents";
import { ALBUM_TYPE_LABEL, getAlbum, getAlbums, getEra } from "@/lib/content";
import { coverDataUri, renderDefaultOgImage } from "@/lib/og-default";

export const alt = "Album card — OlamideVerse";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getAlbums()).map((album) => ({ slug: album.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const album = await getAlbum((await params).slug);
  if (!album) return renderDefaultOgImage();
  const era = await getEra(album.era);
  const accent = era ? ACCENTS[era.accent] : undefined;
  return renderDefaultOgImage({
    eyebrow: `${ALBUM_TYPE_LABEL[album.type]} · ${album.year}`,
    title: album.title,
    spotLine: era ? `Era ${String(era.order).padStart(2, "0")} · ${era.title}` : undefined,
    tagline: album.tracklist.length ? `${album.tracklist.length} tracks. Story, key bars and every track to play.` : "Story, key bars and where to listen.",
    cover: await coverDataUri(album.slug),
    // On ink, dark accents read as their tint (same rule as the pages).
    spot: accent && (accent.onSolid === "#181410" ? accent.solid : accent.tint),
  });
}
