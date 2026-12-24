import type { Metadata } from "next";
import MediaGrid from "@/components/MediaGrid";
import { getEras, getMediaItems } from "@/lib/content";
import StudioHero from "@/components/studio/StudioHero";
import StudioSection from "@/components/studio/StudioSection";
import { resolvePageMetadata } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    title: "Media",
    description:
      "Music videos, freestyles, interviews and live moments — YouTube embeds only, tagged by era.",
    path: "/media",
  });
}

export default async function MediaPage() {
  const [items, eras] = await Promise.all([getMediaItems(), getEras()]);
  const years = items.map((i) => i.year);
  const playable = items.filter((i) => i.youtubeId).length;
  return (
    <>
      <StudioHero
        tag="Media"
        kicker="YouTube embeds only"
        title="Watch"
        spotLine="the archive."
        intro="Music videos, interviews, freestyles and live moments. Search and filter, then tap any reel to load it. Nothing is hosted or ripped."
        stats={[
          { label: "Reels", value: items.length },
          { label: "Playable", value: playable },
          { label: "First", value: Math.min(...years) },
          { label: "Latest", value: Math.max(...years) },
        ]}
      />
      <StudioSection index="01" kicker="The reels" title="Browse">
        <MediaGrid items={items} eras={eras} />
      </StudioSection>
    </>
  );
}
