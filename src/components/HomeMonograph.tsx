"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Books,
  Disc,
  Pause,
  Play,
} from "@phosphor-icons/react";
import DirectDriveTurntable, {
  type TurntableCue,
} from "@/components/anatomy/DirectDriveTurntable";
import O2ShowCountdown from "@/components/O2ShowCountdown";
import { usePlayer, type PlayerTrack } from "@/components/player/PlayerDock";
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

export interface PlayableSlangItem {
  term: SlangTerm;
  carrierTrack?: PlayerTrack | null;
}

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  slangHighlights: PlayableSlangItem[];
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
  const [autoCycle, setAutoCycle] = useState(true);
  const [shelfHovered, setShelfHovered] = useState(false);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => true,
  );
  const player = usePlayer();

  // Auto-cycle the Sixteen Releases selector so visitors immediately notice the
  // interactive preview switching between records; pauses on hover, manual
  // selection, pause toggle, or prefers-reduced-motion.
  useEffect(() => {
    if (!autoCycle || shelfHovered || prefersReducedMotion || shelfAlbums.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setSelectedShelfSlug((prev) => {
        const idx = shelfAlbums.findIndex((a) => a.slug === prev);
        const nextIdx = (idx + 1) % shelfAlbums.length;
        return shelfAlbums[nextIdx]?.slug ?? prev;
      });
    }, 3600);
    return () => window.clearInterval(timer);
  }, [autoCycle, shelfHovered, prefersReducedMotion, shelfAlbums]);

  const activeShelfAlbum =
    shelfAlbums.find((a) => a.slug === selectedShelfSlug) ?? shelfAlbums[0];
  const activeCover = activeShelfAlbum
    ? ALBUM_COVERS[activeShelfAlbum.slug]
    : undefined;

  const receipts = [
    {
      figure: String(stats.albumsCount),
      label: "Releases · 2011–2026",
      href: "/albums",
    },
    {
      figure: `${stats.songsCount}`,
      label: "Documented Cuts",
      href: "/songs",
    },
    {
      figure: "1B+",
      label: "Spotify Streams · Jan 2025",
      href: "/eras/legacy",
    },
    {
      figure: "12,000",
      label: "OVO Wembley Sold Out",
      href: "/impact",
    },
  ];

  return (
    <>
      {/* 1. Bold Hero, O2 Arena Show Countdown & Interactive Turntable */}
      <section className="border-b-6 border-ink bg-ink px-5 pt-10 pb-16 text-paper sm:px-8 sm:pt-14 sm:pb-20">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="grid gap-8 border-b-4 border-danfo pb-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
            <h1 className="ov-ink-wipe font-display text-display-xl text-paper">
              Bariga to <span className="text-danfo">the Empire</span>
            </h1>

            <div className="lg:pb-1">
              <p className="max-w-[44ch] text-base leading-relaxed text-paper/85 sm:text-lg">
                How Olamide Adedeji took Yoruba street rap from Coded Tunes
                sessions in Bariga to sixteen releases, the YBNL dynasty, and
                headline arenas worldwide.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/eras"
                  className="ov-btn ov-btn-danfo ov-icon-inline px-5 py-3 text-xs sm:text-sm"
                >
                  <Books className="ov-icon" size={17} weight={OV_ICON_WEIGHT} aria-hidden />
                  Read the {stats.erasCount} eras
                  <ArrowRight className="ov-icon" size={15} weight={OV_ICON_WEIGHT} aria-hidden />
                </Link>
                <Link
                  href="/albums"
                  className="ov-btn ov-icon-inline border-3 border-paper/60 bg-transparent px-5 py-3 text-xs text-paper hover:border-danfo hover:bg-danfo hover:text-ink sm:text-sm"
                >
                  <Disc className="ov-icon" size={17} weight={OV_ICON_WEIGHT} aria-hidden />
                  Browse {stats.albumsCount} releases
                </Link>
              </div>
            </div>
          </div>

          <O2ShowCountdown />

          <DirectDriveTurntable cues={cues} />
        </div>
      </section>

      {/* 2. Verified Receipts Strip (Idea #2) */}
      <section className="border-b-3 border-ink bg-paper-dim px-5 py-8 sm:px-8">
        <div
          data-tour="receipts-strip"
          className="mx-auto grid max-w-6xl grid-cols-2 border-3 border-ink bg-white shadow-paste sm:grid-cols-4"
        >
          {receipts.map((item, idx) => (
            <Link
              key={item.label}
              href={item.href}
              className={`group p-4 transition-colors hover:bg-danfo-tint sm:p-5 ${
                idx < 3 ? "border-b-3 border-ink sm:border-r-3 sm:border-b-0" : ""
              } ${idx === 1 ? "sm:border-r-3" : ""} ${idx === 0 || idx === 2 ? "border-r-3 sm:border-r-3" : ""}`}
            >
              <span className="font-display block text-3xl leading-none text-ink sm:text-4xl">
                {item.figure}
              </span>
              <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-ink-soft group-hover:text-ink">
                {item.label}
                <ArrowUpRight size={12} weight={OV_ICON_WEIGHT} aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Sixteen Releases Auto-Cycling & Interactive Showcase */}
      <section
        data-tour="discography-shelf"
        className="border-b-6 border-ink bg-paper px-5 py-16 text-ink sm:px-8 sm:py-20"
        onMouseEnter={() => setShelfHovered(true)}
        onMouseLeave={() => setShelfHovered(false)}
        onFocusCapture={() => setShelfHovered(true)}
        onBlurCapture={() => setShelfHovered(false)}
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-3 border-ink pb-4">
            <h2 className="font-display text-4xl uppercase leading-none sm:text-5xl">
              Sixteen Releases, 2011–2026
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setAutoCycle((prev) => !prev)}
                aria-pressed={!autoCycle}
                className="inline-flex items-center gap-1.5 border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-ink shadow-paste-sm hover:bg-danfo-tint"
              >
                {autoCycle && !prefersReducedMotion ? (
                  <>
                    <Pause size={12} weight="fill" aria-hidden />
                    Auto-cycling
                  </>
                ) : (
                  <>
                    <Play size={12} weight="fill" aria-hidden />
                    Resume cycle
                  </>
                )}
              </button>

              <Link
                href="/albums"
                className="ov-btn ov-btn-ghost px-4 py-1.5 text-xs"
              >
                Open discography
                <ArrowUpRight size={14} weight={OV_ICON_WEIGHT} aria-hidden />
              </Link>
            </div>
          </div>

          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
            <div
              role="listbox"
              aria-label="Olamide releases from 2011 to 2026"
              className="grid gap-2 sm:grid-cols-2"
            >
              {shelfAlbums.map((album) => {
                const selected = album.slug === activeShelfAlbum?.slug;
                return (
                  <button
                    key={album.slug}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      setSelectedShelfSlug(album.slug);
                      setAutoCycle(false);
                    }}
                    className={`flex items-center justify-between gap-3 border-3 border-ink px-3.5 py-2.5 text-left transition-all ${
                      selected
                        ? "-translate-x-0.5 -translate-y-0.5 bg-ink text-paper shadow-[3px_3px_0_var(--color-danfo)]"
                        : "bg-white text-ink hover:bg-danfo-tint"
                    }`}
                  >
                    <span className="truncate font-display text-base uppercase tracking-wide">
                      {album.title}
                    </span>
                    <span
                      className={`shrink-0 text-xs font-bold tabular-nums ${
                        selected ? "text-danfo" : "text-ink-soft"
                      }`}
                    >
                      {album.year}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeShelfAlbum ? (
              <div className="border-3 border-ink bg-white shadow-paste">
                <div className="flex items-center justify-between border-b-3 border-ink bg-danfo px-4 py-2 text-ink">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {activeShelfAlbum.eraTitle}
                  </span>
                  <span className="font-display text-lg tabular-nums">
                    {activeShelfAlbum.year}
                  </span>
                </div>

                <div className="grid gap-6 p-5 sm:grid-cols-[180px_1fr] sm:items-center sm:p-6">
                  <div className="relative aspect-square w-full overflow-hidden border-3 border-ink bg-ink shadow-paste-sm">
                    {activeCover ? (
                      <Image
                        src={activeCover}
                        alt={`${activeShelfAlbum.title} cover art`}
                        fill
                        sizes="180px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center p-4 text-center font-display text-xl text-paper">
                        {activeShelfAlbum.title}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-3xl uppercase leading-none text-ink">
                      {activeShelfAlbum.title}
                    </h3>
                    <p className="mt-2 text-xs font-bold uppercase tracking-wider text-ink-soft">
                      {activeShelfAlbum.typeLabel}
                      {activeShelfAlbum.trackCount > 0
                        ? ` · ${activeShelfAlbum.trackCount} tracks`
                        : ""}
                    </p>
                    {activeShelfAlbum.producer ? (
                      <p className="mt-1.5 text-xs text-ink-soft">
                        Production: <strong className="text-ink">{activeShelfAlbum.producer}</strong>
                      </p>
                    ) : null}
                    <div className="mt-5">
                      <Link
                        href={`/albums/${activeShelfAlbum.slug}`}
                        className="ov-btn ov-btn-danfo px-4 py-2.5 text-xs"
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

      {/* 4. Six Eras — Bold Typographic Chronology */}
      <section
        data-tour="six-eras"
        className="border-b-6 border-ink bg-ink px-5 py-16 text-paper sm:px-8 sm:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-4 border-danfo pb-4">
            <h2 className="font-display text-4xl uppercase leading-none sm:text-5xl">
              Six Eras
            </h2>
            <Link
              href="/eras"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-danfo hover:underline"
            >
              Full timeline
              <ArrowRight size={14} weight={OV_ICON_WEIGHT} aria-hidden />
            </Link>
          </div>

          <ol className="divide-y-2 divide-paper/20 border-b-2 border-paper/20">
            {eras.map((era) => (
              <li key={era.slug}>
                <Link
                  href={`/eras/${era.slug}`}
                  className="group grid gap-3 py-5 transition-colors hover:bg-[#221D18] sm:grid-cols-[140px_230px_1fr_auto] sm:items-baseline sm:gap-6 sm:px-3"
                >
                  <span className="text-xs font-bold tabular-nums text-danfo">
                    {era.years}
                  </span>
                  <span className="font-display text-2xl uppercase leading-tight text-paper group-hover:text-danfo">
                    {era.title}
                  </span>
                  <span className="text-sm leading-relaxed text-paper/80">
                    {era.thesis}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-ink-muted group-hover:text-danfo">
                    {era.albumsCount} {era.albumsCount === 1 ? "release" : "releases"}
                    <ArrowUpRight size={14} weight={OV_ICON_WEIGHT} aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Essential Cuts & Playable Yoruba Street Lingo (Idea #3) */}
      <section
        data-tour="sound-and-lingo"
        className="bg-paper px-5 py-16 text-ink sm:px-8 sm:py-20"
      >
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2">
          {/* Essential Cuts */}
          <div className="border-3 border-ink bg-white p-6 shadow-paste">
            <div className="mb-5 flex items-baseline justify-between gap-3 border-b-3 border-ink pb-3">
              <h2 className="font-display text-3xl uppercase">Essential Cuts</h2>
              <Link
                href="/songs"
                className="text-xs font-bold uppercase tracking-wider text-ink underline decoration-2 underline-offset-4 hover:text-[#8A6400]"
              >
                All {stats.songsCount} songs
              </Link>
            </div>

            <ol className="divide-y-2 divide-ink/15 border-b-2 border-ink/15">
              {featuredSongs.map((song) => {
                const isPlaying = player.track?.id === song.id;
                return (
                  <li
                    key={song.id}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2.5">
                        <span className="truncate font-display text-xl uppercase text-ink">
                          {song.title}
                        </span>
                        <span className="text-xs font-bold tabular-nums text-ink-soft">
                          {song.year}
                        </span>
                      </div>
                      {song.artists ? (
                        <p className="truncate text-xs text-ink-soft">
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
                        className={`inline-flex shrink-0 items-center gap-1.5 border-2 border-ink px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                          isPlaying
                            ? "bg-ink text-danfo"
                            : "bg-danfo text-ink shadow-[2px_2px_0_var(--color-ink)] hover:opacity-90"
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

          {/* Playable Yoruba Street Lingo (Idea #3) */}
          <div className="border-3 border-ink bg-white p-6 shadow-paste">
            <div className="mb-5 flex items-baseline justify-between gap-3 border-b-3 border-ink pb-3">
              <h2 className="font-display text-3xl uppercase">
                Yoruba Street Lingo
              </h2>
              <Link
                href="/slang"
                className="text-xs font-bold uppercase tracking-wider text-ink underline decoration-2 underline-offset-4 hover:text-[#8A6400]"
              >
                All {stats.slangCount} terms
              </Link>
            </div>

            <dl className="divide-y-2 divide-ink/15 border-b-2 border-ink/15">
              {slangHighlights.map(({ term, carrierTrack }) => {
                const canHear = Boolean(carrierTrack && hasAnyEmbed(carrierTrack));
                const isPlaying = Boolean(
                  carrierTrack && player.track?.id === carrierTrack.id,
                );
                return (
                  <div key={term.id} className="py-3.5">
                    <dt className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-xl uppercase text-ink">
                        {term.term}
                      </span>

                      {canHear && carrierTrack ? (
                        <button
                          type="button"
                          onClick={() => player.toggle(carrierTrack)}
                          className={`inline-flex items-center gap-1 border-2 border-ink px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wider transition-colors ${
                            isPlaying
                              ? "bg-ink text-danfo"
                              : "bg-danfo text-ink hover:opacity-90"
                          }`}
                        >
                          <Play size={10} weight="fill" aria-hidden />
                          {isPlaying ? "Playing" : `Hear ${term.songTitle}`}
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-ink-soft">
                          {term.songTitle} · {term.year}
                        </span>
                      )}
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-ink-soft">
                      {term.meaning}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
