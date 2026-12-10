import type { Metadata } from "next";
import MediaGrid from "@/components/MediaGrid";
import PosterHero from "@/components/PosterHero";
import Ticker from "@/components/chrome/Ticker";
import { getEras, getMediaItems } from "@/lib/content";
import { resolvePageMetadata } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    title: "Media",
    description:
      "Music videos, freestyles, interviews and live moments — YouTube embeds only, tagged by era.",
    path: "/media",
  });
}

const TICKER = [
  "Click a poster to screen it",
  "Embeds only — no ripped video",
  "Search titles, eras & notes",
];

export default async function MediaPage() {
  const [items, eras] = await Promise.all([getMediaItems(), getEras()]);
  return (
    <>
      <div className="border-b border-[#0E0D0C]/18 bg-[#F3EFE7] px-5 py-2 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#4A423A]">
          <div className="flex items-center gap-3">
            <span className="bg-[var(--color-spot)] px-2 py-0.5 text-[var(--color-spot-ink)]">
              BARIGA OUTDOOR CINEMA
            </span>
            <span>VISUAL PRESSINGS &amp; BROADCAST ARCHIVE</span>
          </div>
          <div className="flex items-center gap-4">
            <span>2010 — PRESENT</span>
            <span className="hidden sm:inline-block">EMBEDS ONLY · NO RIPPED MEDIA</span>
          </div>
        </div>
      </div>

      <PosterHero
        eyebrow="Screening wall"
        title={
          <>
            Cinema &amp; <span className="text-[var(--color-spot)]">Visuals</span>
          </>
        }
        intro="A screening wall of music videos, interviews and live moments — search and filter, then tap any reel to load the YouTube embed. Nothing hosted or ripped."
      />
      <Ticker items={TICKER} />
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <MediaGrid items={items} eras={eras} />
      </section>
    </>
  );
}
