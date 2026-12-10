"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Books, Disc, Play } from "@phosphor-icons/react";
import DirectDriveTurntable, {
  type TurntableCue,
} from "@/components/anatomy/DirectDriveTurntable";
import O2ShowCountdown from "@/components/O2ShowCountdown";
import { usePlayer } from "@/components/player/PlayerDock";
import { hasAnyEmbed } from "@/lib/embeds";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import { ALBUM_COVERS } from "@/lib/photos";
import type { SlangTerm, Song } from "@/lib/content-schema";

export interface ShelfAlbumItem {
  slug: string;
  title: string;
  year: number;
  eraTitle: string;
  eraOrder: number;
  typeLabel: string;
  trackCount: number;
  producer?: string;
}

export interface SteppedEraSummary {
  slug: string;
  order: number;
  title: string;
  years: string;
  thesis: string;
  albumsCount: number;
  trackCount: number;
}

export default function HomeMonograph({
  cues,
  shelfAlbums,
  eras,
  featuredSongs,
  slangHighlights,
  stats,
}: {
  cues: TurntableCue[];
  shelfAlbums: ShelfAlbumItem[];
  eras: SteppedEraSummary[];
  featuredSongs: Song[];
  slangHighlights: SlangTerm[];
  stats: {
    erasCount: number;
    albumsCount: number;
    songsCount: number;
    slangCount: number;
  };
}) {
  const [selectedShelfSlug, setSelectedShelfSlug] = useState(
    shelfAlbums[shelfAlbums.length - 1]?.slug ?? shelfAlbums[0]?.slug ?? "",
  );
  const player = usePlayer();

  const activeShelfAlbum =
    shelfAlbums.find((a) => a.slug === selectedShelfSlug) ?? shelfAlbums[0];
  const activeCover = activeShelfAlbum
    ? ALBUM_COVERS[activeShelfAlbum.slug]
    : undefined;

  return (
    <>
      {/* 1. Hero, O2 Arena Show Countdown & Interactive Turntable */}
      <section className="border-b border-[#F4EFE6]/16 bg-[#0E0D0C] px-5 pt-10 pb-16 text-[#F4EFE6] sm:px-8 sm:pt-14 sm:pb-20">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
            <h1 className="ov-ink-wipe font-display text-display-xl text-[#F4EFE6]">
              Bariga to <span className="text-[#F5B301]">the Empire</span>
            </h1>

            <div className="lg:pb-2">
              <p className="max-w-[44ch] text-base leading-relaxed text-[#F4EFE6]/82">
                How Olamide Adedeji took Yoruba street rap from Coded Tunes
                sessions in Bariga to sixteen albums, the YBNL label dynasty,
                and headline arenas worldwide.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/eras"
                  className="inline-flex items-center gap-2 bg-[#F5B301] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#0E0D0C] transition-opacity hover:opacity-90"
                >
                  <Books size={17} weight={OV_ICON_WEIGHT} aria-hidden />
                  Read the {stats.erasCount} eras
                  <ArrowRight size={15} weight={OV_ICON_WEIGHT} aria-hidden />
                </Link>
                <Link
                  href="/albums"
                  className="inline-flex items-center gap-2 border border-[#F4EFE6]/35 px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#F4EFE6] transition-colors hover:border-[#F5B301] hover:text-[#F5B301]"
                >
                  <Disc size={17} weight={OV_ICON_WEIGHT} aria-hidden />
                  Browse {stats.albumsCount} releases
                </Link>
              </div>
            </div>
          </div>

          <O2ShowCountdown />

          <DirectDriveTurntable cues={cues} />
        </div>
      </section>

      {/* 2. Sixteen Releases Discography Selector */}
      <section className="border-b border-[#0E0D0C]/16 bg-[#F4EFE6] px-5 py-16 text-[#0E0D0C] sm:px-8 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#0E0D0C]/20 pb-4">
            <h2 className="font-display text-4xl uppercase leading-none sm:text-5xl">
              Sixteen Releases, 2011–2026
            </h2>
            <Link
              href="/albums"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0E0D0C] underline decoration-[#0E0D0C]/40 underline-offset-4 hover:text-[#8A6400]"
            >
              Open full discography
              <ArrowUpRight size={15} weight={OV_ICON_WEIGHT} aria-hidden />
            </Link>
          </div>

          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
            <div
              role="listbox"
              aria-label="Olamide releases from 2011 to 2026"
              className="grid gap-1.5 sm:grid-cols-2"
            >
              {shelfAlbums.map((album) => {
                const selected = album.slug === activeShelfAlbum?.slug;
                return (
                  <button
                    key={album.slug}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => setSelectedShelfSlug(album.slug)}
                    className={`flex items-center justify-between gap-3 border px-3.5 py-2.5 text-left transition-colors ${
                      selected
                        ? "border-[#0E0D0C] bg-[#0E0D0C] text-[#F4EFE6]"
                        : "border-[#0E0D0C]/18 bg-white text-[#0E0D0C] hover:border-[#0E0D0C]"
                    }`}
                  >
                    <span className="truncate font-display text-base uppercase tracking-wide">
                      {album.title}
                    </span>
                    <span
                      className={`shrink-0 text-xs font-semibold tabular-nums ${
                        selected ? "text-[#F5B301]" : "text-[#4A423A]"
                      }`}
                    >
                      {album.year}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeShelfAlbum ? (
              <div className="border border-[#0E0D0C]/25 bg-white p-6">
                <div className="grid gap-6 sm:grid-cols-[180px_1fr] sm:items-center">
                  <div className="relative aspect-square w-full overflow-hidden border border-[#0E0D0C]/20 bg-[#0E0D0C]">
                    {activeCover ? (
                      <Image
                        src={activeCover}
                        alt={`${activeShelfAlbum.title} cover art`}
                        fill
                        sizes="180px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center p-4 text-center font-display text-xl text-[#F4EFE6]">
                        {activeShelfAlbum.title}
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#8A6400]">
                      {activeShelfAlbum.eraTitle} · {activeShelfAlbum.year}
                    </p>
                    <h3 className="font-display mt-1 text-3xl uppercase leading-none text-[#0E0D0C]">
                      {activeShelfAlbum.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#4A423A]">
                      {activeShelfAlbum.typeLabel}
                      {activeShelfAlbum.trackCount > 0
                        ? ` · ${activeShelfAlbum.trackCount} tracks`
                        : ""}
                    </p>
                    {activeShelfAlbum.producer ? (
                      <p className="mt-1 text-xs text-[#4A423A]">
                        Production: {activeShelfAlbum.producer}
                      </p>
                    ) : null}
                    <div className="mt-5">
                      <Link
                        href={`/albums/${activeShelfAlbum.slug}`}
                        className="inline-flex items-center gap-1.5 bg-[#F5B301] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0E0D0C] hover:opacity-90"
                      >
                        Open sleeve notes
                        <ArrowRight size={14} weight={OV_ICON_WEIGHT} aria-hidden />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* 3. Six Eras — Clean Typographic Chronology List */}
      <section className="border-b border-[#F4EFE6]/16 bg-[#0E0D0C] px-5 py-16 text-[#F4EFE6] sm:px-8 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#F4EFE6]/20 pb-4">
            <h2 className="font-display text-4xl uppercase leading-none sm:text-5xl">
              Six Eras
            </h2>
            <Link
              href="/eras"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F5B301] hover:underline"
            >
              Full timeline
              <ArrowRight size={14} weight={OV_ICON_WEIGHT} aria-hidden />
            </Link>
          </div>

          <ol className="divide-y divide-[#F4EFE6]/16 border-b border-[#F4EFE6]/16">
            {eras.map((era) => (
              <li key={era.slug}>
                <Link
                  href={`/eras/${era.slug}`}
                  className="group grid gap-3 py-5 transition-colors hover:bg-[#161412] sm:grid-cols-[140px_220px_1fr_auto] sm:items-baseline sm:gap-6 sm:px-3"
                >
                  <span className="text-xs font-semibold tabular-nums text-[#F5B301]">
                    {era.years}
                  </span>
                  <span className="font-display text-2xl uppercase leading-tight text-[#F4EFE6] group-hover:text-[#F5B301]">
                    {era.title}
                  </span>
                  <span className="text-sm leading-relaxed text-[#F4EFE6]/76">
                    {era.thesis}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F4EFE6]/70 group-hover:text-[#F5B301]">
                    {era.albumsCount} {era.albumsCount === 1 ? "release" : "releases"}
                    <ArrowUpRight size={14} weight={OV_ICON_WEIGHT} aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Essential Cuts & Yoruba Street Lingo */}
      <section className="bg-[#F4EFE6] px-5 py-16 text-[#0E0D0C] sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2">
          {/* Essential Cuts */}
          <div>
            <div className="mb-5 flex items-baseline justify-between gap-3 border-b border-[#0E0D0C]/20 pb-3">
              <h2 className="font-display text-3xl uppercase">Essential Cuts</h2>
              <Link
                href="/songs"
                className="text-xs font-bold uppercase tracking-wider text-[#0E0D0C] underline decoration-[#0E0D0C]/40 underline-offset-4 hover:text-[#8A6400]"
              >
                All {stats.songsCount} songs
              </Link>
            </div>

            <ol className="divide-y divide-[#0E0D0C]/14 border-b border-[#0E0D0C]/14">
              {featuredSongs.map((song) => {
                const isPlaying = player.track?.id === song.id;
                return (
                  <li
                    key={song.id}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2.5">
                        <span className="truncate font-display text-xl uppercase text-[#0E0D0C]">
                          {song.title}
                        </span>
                        <span className="text-xs font-semibold tabular-nums text-[#4A423A]">
                          {song.year}
                        </span>
                      </div>
                      {song.artists ? (
                        <p className="truncate text-xs text-[#4A423A]">
                          {song.artists}
                        </p>
                      ) : null}
                    </div>

                    {hasAnyEmbed(song) ? (
                      <button
                        type="button"
                        onClick={() =>
                          player.toggle({
                            id: song.id,
                            title: song.title,
                            subtitle: song.artists ?? undefined,
                            spotifyTrackId: song.spotifyTrackId,
                            youtubeId: song.youtubeId,
                            appleMusicId: song.appleMusicId,
                            audiomackUrl: song.audiomackUrl,
                          })
                        }
                        className={`inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                          isPlaying
                            ? "bg-[#0E0D0C] text-[#F5B301]"
                            : "bg-[#F5B301] text-[#0E0D0C] hover:opacity-90"
                        }`}
                      >
                        <Play size={11} weight="fill" aria-hidden />
                        {isPlaying ? "Playing" : "Listen"}
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Yoruba Street Lingo */}
          <div>
            <div className="mb-5 flex items-baseline justify-between gap-3 border-b border-[#0E0D0C]/20 pb-3">
              <h2 className="font-display text-3xl uppercase">
                Yoruba Street Lingo
              </h2>
              <Link
                href="/slang"
                className="text-xs font-bold uppercase tracking-wider text-[#0E0D0C] underline decoration-[#0E0D0C]/40 underline-offset-4 hover:text-[#8A6400]"
              >
                All {stats.slangCount} terms
              </Link>
            </div>

            <dl className="divide-y divide-[#0E0D0C]/14 border-b border-[#0E0D0C]/14">
              {slangHighlights.map((term) => (
                <div key={term.id} className="py-3.5">
                  <dt className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-xl uppercase text-[#0E0D0C]">
                      {term.term}
                    </span>
                    <span className="text-xs text-[#4A423A]">
                      {term.songTitle} · {term.year}
                    </span>
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#4A423A]">
                    {term.meaning}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
