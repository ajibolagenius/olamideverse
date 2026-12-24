import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import AlbumGrid from "@/components/AlbumGrid";
import PlayButton from "@/components/studio/PlayButton";
import StudioHero, { studioCta } from "@/components/studio/StudioHero";
import StudioSection from "@/components/studio/StudioSection";
import { getAlbums, getEras } from "@/lib/content";
import { getFeatureFlags } from "@/lib/settings";
import { resolvePageMetadata } from "@/lib/site";
import { getStudioMonographProps } from "@/lib/studio-monograph";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    title: "Discography",
    description: "Every Olamide album and mixtape, cover-forward — filterable by era, sortable by release date.",
    path: "/albums",
  });
}

export default async function AlbumsPage() {
  const [albums, eras, flags, studio] = await Promise.all([
    getAlbums(),
    getEras(),
    getFeatureFlags(),
    getStudioMonographProps(),
  ]);
  const latest = studio.albums[studio.albums.length - 1];
  const first = studio.albums[0];
  const tracks = albums.reduce((n, a) => n + a.tracklist.length, 0);

  return (
    <>
      <StudioHero
        tag="Discography"
        kicker={`${first?.year ?? 2011} – ${latest?.year ?? 2026}`}
        title={`${albums.length} releases.`}
        spotLine="One shelf."
        intro="Studio albums, mixtapes, EPs and joint records. Filter by era, flip through the crate, and open any sleeve for the tracklist and the story behind it."
        actions={
          <>
            <a href="#shelf" className={studioCta.primary}>
              Browse the shelf ↓
            </a>
            <Link href="/songs" className={studioCta.secondary}>
              Every song →
            </Link>
          </>
        }
        aside={
          latest?.cover ? (
            <div className="mx-auto w-full max-w-md">
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-studio-paper/60">Latest release</p>
              <div className="relative flex items-center">
                <Link href={`/albums/${latest.slug}`} className="relative z-10 aspect-square w-[70%] border border-studio-paper/25">
                  <Image src={latest.cover} alt={`${latest.title} cover art`} fill priority sizes="20rem" className="object-cover" />
                </Link>
                <span
                  aria-hidden
                  className="-ml-[28%] aspect-square w-[58%] rounded-full border border-studio-paper/15"
                  style={{ background: "repeating-radial-gradient(circle, #1a1816 0 2px, #0e0d0c 2px 5px)" }}
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="font-display text-2xl uppercase leading-none">
                  {latest.title} <span className="text-studio-paper/50">({latest.year})</span>
                </p>
                <PlayButton cue={latest.cue} tone="dark" label="Play" />
              </div>
            </div>
          ) : null
        }
        stats={[
          { label: "Releases", value: albums.length },
          { label: "Album tracks", value: tracks },
          { label: "Eras", value: String(eras.length).padStart(2, "0") },
          { label: "Span", value: `${first?.year ?? 2011}–${latest?.year ?? 2026}` },
        ]}
      />

      <StudioSection id="shelf" index="01" kicker="The shelf" title="Every record">
        <AlbumGrid albums={albums} eras={eras} showFavorites={flags.fanzone} />
      </StudioSection>
    </>
  );
}
