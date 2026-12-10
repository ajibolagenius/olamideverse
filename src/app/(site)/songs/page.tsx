import type { Metadata } from "next";
import PosterHero from "@/components/PosterHero";
import SongCatalog from "@/components/SongCatalog";
import Ticker from "@/components/chrome/Ticker";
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

const TICKER = [
  "2010 — today",
  "Album tracks · singles · features · freestyles · lives · snippets",
  "Verified · Documented · Lore",
  "Titles & credits — no full lyrics",
  "Embeds only — nothing hosted",
];

export default async function SongsPage() {
  const [allSongs, eras] = await Promise.all([
    getSongs(),
    getEras(),
  ]);
  // One row per record — an album cut absorbs its single/feature/snippet twins.
  const songs = dedupeSongs(allSongs);
  const catalogCount = songs.filter((s) => s.type !== "album-track").length;
  const albumTrackCount = songs.length - catalogCount;

  return (
    <>
      <div className="border-b border-[#0E0D0C]/18 bg-[#F3EFE7] px-5 py-2 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#4A423A]">
          <div className="flex items-center gap-3">
            <span className="bg-[var(--color-spot)] px-2 py-0.5 text-[var(--color-spot-ink)]">
              CATALOGUE DOSSIER
            </span>
            <span>BARIGA → YBNL NATION RESEARCHED DATABASE</span>
          </div>
          <div className="flex items-center gap-4">
            <span>2010 — PRESENT</span>
            <span className="hidden sm:inline-block">EMBEDS ONLY · NO HOSTED AUDIO</span>
          </div>
        </div>
      </div>

      <PosterHero
        eyebrow="Living catalogue"
        title={
          <>
            The <span className="text-[var(--color-spot)]">Songs</span>
          </>
        }
        intro="Every documented cut we can stand behind — album tracks flattened from the discography, plus singles, features, freestyles, lives and snippets researched from 2010 to today. Titles, years and credits. No lyrics dump."
      />
      <Ticker items={TICKER} />
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="mb-8 border border-[#0E0D0C]/25 bg-white p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#0E0D0C]/15 pb-2 font-mono text-[0.66rem] font-bold uppercase tracking-wider text-[#4A423A]">
            <span>RESEARCH SPECIFICATION &amp; CONFIDENCE TIERS</span>
            <span>{songs.length} TOTAL ENTRIES ({albumTrackCount} ALBUM · {catalogCount} RESEARCHED)</span>
          </div>
          <p className="max-w-3xl text-sm leading-relaxed text-[#4A423A]">
            Each record appears once — where a cut reached us as both an album track and a single or snippet, the album row carries it. Status seals mark archival confidence:
          </p>
          <div className="mt-3 flex flex-wrap gap-4 font-mono text-xs">
            <span className="flex items-center gap-1.5">
              <span className="border border-[#0E0D0C] bg-[var(--color-spot)] px-1.5 py-0.5 font-bold text-[var(--color-spot-ink)]">
                VERIFIED
              </span>
              <span className="text-[#4A423A]">Working third-party embed available</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="border border-[#0E0D0C] bg-white px-1.5 py-0.5 font-bold text-[#0E0D0C]">
                DOCUMENTED
              </span>
              <span className="text-[#4A423A]">Cited release with primary source</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="border border-[#0E0D0C]/30 bg-[#F3EFE7] px-1.5 py-0.5 font-bold text-[#4A423A]">
                LORE
              </span>
              <span className="text-[#4A423A]">Fan-memory / cultural evidence</span>
            </span>
          </div>
        </div>
        <SongCatalog songs={songs} eras={eras} />
      </section>
    </>
  );
}
