import { ACCENTS } from "@/lib/accents";
import { getAlbums, getEra, getEras } from "@/lib/content";
import { coverDataUri, renderDefaultOgImage } from "@/lib/og-default";

export const alt = "Era chapter card — OlamideVerse";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getEras()).map((era) => ({ era: era.slug }));
}

export default async function Image({ params }: { params: Promise<{ era: string }> }) {
  const era = await getEra((await params).era);
  if (!era) return renderDefaultOgImage();
  const accent = ACCENTS[era.accent];
  const albums = (await getAlbums()).filter((a) => a.era === era.slug);
  let cover: string | undefined;
  for (const a of albums) if ((cover = await coverDataUri(a.slug))) break;
  return renderDefaultOgImage({
    eyebrow: `Chapter ${String(era.order).padStart(2, "0")} · ${era.years}`,
    title: era.title,
    tagline: era.thesis,
    cover,
    // On ink, dark accents read as their tint (same rule as the pages).
    spot: accent && (accent.onSolid === "#181410" ? accent.solid : accent.tint),
  });
}
