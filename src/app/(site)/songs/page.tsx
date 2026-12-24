import type { Metadata } from "next";
import SongCatalog from "@/components/SongCatalog";
import StudioHero from "@/components/studio/StudioHero";
import StudioSection from "@/components/studio/StudioSection";
import { dedupeSongs, getEras, getSongs } from "@/lib/content";
import { resolvePageMetadata } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    title: "Songs",
    description:
      "A living catalogue of Olamide songs — album tracks, singles, features, freestyles, lives and snippets from 2010 to today. Titles and credits, embeds only, no lyrics dump.",
    path: "/songs",
  });
}

export default async function SongsPage() {
  const [allSongs, eras] = await Promise.all([
    getSongs(),
    getEras(),
  ]);
  // One row per record — an album cut absorbs its single/feature/snippet twins.
  const songs = dedupeSongs(allSongs);
  const catalogCount = songs.filter((s) => s.type !== "album-track").length;
  const albumTrackCount = songs.length - catalogCount;

  const verified = songs.filter((s) => s.status === "verified").length;
  const tiers = [
    { name: "Verified", cls: "border-studio-ink bg-studio-spot text-studio-ink", body: "Plays from a working embed" },
    { name: "Documented", cls: "border-studio-ink bg-white text-studio-ink", body: "Cited release with a primary source" },
    { name: "Lore", cls: "border-studio-ink/30 bg-studio-paper text-studio-muted", body: "Fan memory and cultural evidence" },
  ];

  return (
    <>
      <StudioHero
        tag="Songs"
        kicker="2010 to today · embeds only"
        title="Every cut."
        spotLine="One catalogue."
        intro="Album tracks, singles, features, freestyles, lives and snippets. Titles, years and credits, each record once. Press play on anything with a source."
        stats={[
          { label: "Entries", value: songs.length },
          { label: "Album tracks", value: albumTrackCount },
          { label: "Researched", value: catalogCount },
          { label: "Playable", value: verified },
        ]}
      />
      <StudioSection index="01" kicker="The catalogue" title="Search and play">
        <dl className="mb-8 grid gap-px border border-studio-ink bg-studio-ink sm:grid-cols-3">
          {tiers.map((t) => (
            <div key={t.name} className="flex items-center gap-3 bg-studio-paper p-4">
              <dt className={`border px-1.5 py-0.5 font-mono text-xs font-bold uppercase ${t.cls}`}>{t.name}</dt>
              <dd className="text-sm text-studio-muted">{t.body}</dd>
            </div>
          ))}
        </dl>
        <SongCatalog songs={songs} eras={eras} />
      </StudioSection>
    </>
  );
}
