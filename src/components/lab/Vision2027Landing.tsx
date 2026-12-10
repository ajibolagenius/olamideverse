"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { OV_ICON_WEIGHT } from "@/lib/icons";

gsap.registerPlugin(ScrollTrigger);

export interface VisionEra {
  slug: string;
  title: string;
  years: string;
  order: number;
  thesis: string;
  pullQuote: string;
  momentsCount: number;
  albumsCount: number;
  trackCount: number;
  flagshipAlbumSlug: string;
  flagshipAlbumTitle: string;
  flagshipYear: number;
  flagshipCover: string | null;
  firstMomentBody: string;
}

export interface VisionAlbum {
  catalogCode: string;
  slug: string;
  title: string;
  year: number;
  era: string;
  type: string;
  trackCount: number;
  cover: string | null;
}

export interface VisionSong {
  id: string;
  title: string;
  artists?: string;
  year: number;
  type: string;
}

export interface VisionSlang {
  id: string;
  term: string;
  phonetic: string;
  literal: string;
  meaning: string;
  songTitle: string;
  year: number;
}

export interface Vision2027LandingProps {
  eras: VisionEra[];
  albums: VisionAlbum[];
  latestSongs: VisionSong[];
  slang: VisionSlang[];
  stats: {
    totalEras: number;
    totalAlbums: number;
    totalSongs: number;
    verifiedSongs: number;
    spotifyCount: number;
    youtubeCount: number;
    influenceNodes: number;
    influenceEdges: number;
  };
}

const O2_TARGET_MS = Date.parse("2027-03-25T19:00:00Z");

function subscribeMinute(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const id = window.setInterval(cb, 60_000);
  return () => window.clearInterval(id);
}

function getCountdownSnapshot(): string {
  const diff = Math.max(0, O2_TARGET_MS - Date.now());
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  return `${days}d:${String(hours).padStart(2, "0")}h:${String(mins).padStart(2, "0")}m`;
}

export default function Vision2027Landing({
  eras,
  albums,
  latestSongs,
  slang,
  stats,
}: Vision2027LandingProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const vinylRef = useRef<HTMLDivElement>(null);

  // Act I: selected era record in the pull-out vinyl hero (defaults to Legacy / Time and Space)
  const [heroEraSlug, setHeroEraSlug] = useState<string>(
    eras[eras.length - 1]?.slug ?? "legacy",
  );
  // Act II: expanded record spine in the 16-album gatefold shelf
  const [activeSpineSlug, setActiveSpineSlug] = useState<string>(
    albums[albums.length - 1]?.slug ?? "time-and-space",
  );
  // Act III: active chapter synced with ScrollTrigger
  const [scrollEraOrder, setScrollEraOrder] = useState<number>(1);
  // Act IV: interactive Yoruba type specimen index
  const [slangIndex, setSlangIndex] = useState<number>(0);

  const countdownRaw = useSyncExternalStore(
    subscribeMinute,
    getCountdownSnapshot,
    () => "---d:--h:--m",
  );
  const [daysLeft, hoursLeft, minsLeft] = countdownRaw.split(":");

  const heroEra =
    eras.find((e) => e.slug === heroEraSlug) ?? eras[eras.length - 1];
  const scrollEra =
    eras.find((e) => e.order === scrollEraOrder) ?? eras[0];
  const currentSlang = slang[slangIndex] ?? slang[0];

  const verifiedPct = Math.round(
    (stats.verifiedSongs / Math.max(stats.totalSongs, 1)) * 100,
  );

  // Pull-out vinyl animation when heroEraSlug changes
  useEffect(() => {
    const disc = vinylRef.current;
    if (!disc) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          disc,
          { x: -48, rotation: -24 },
          { x: 0, rotation: 0, duration: 0.55, ease: "power3.out" },
        );
      });
    }, disc);
    return () => ctx.revert();
  }, [heroEraSlug]);

  // Hero entrance + ScrollTrigger 6-Era Monograph synchronization
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-mono-hero]", {
          y: 26,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        });
      });

      // ScrollTrigger sync works cleanly regardless of motion preference
      gsap.utils.toArray<HTMLElement>("[data-era-plate]").forEach((plate) => {
        const order = Number(plate.dataset.eraOrder || "1");
        ScrollTrigger.create({
          trigger: plate,
          start: "top 55%",
          end: "bottom 55%",
          onEnter: () => setScrollEraOrder(order),
          onEnterBack: () => setScrollEraOrder(order),
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const stepSlang = (delta: number) => {
    if (slang.length === 0) return;
    setSlangIndex((i) => (i + delta + slang.length) % slang.length);
  };

  return (
    <div
      ref={rootRef}
      className="min-h-screen bg-[#0E0D0C] text-[#F3EFE7] selection:bg-[#E8A800] selection:text-[#0E0D0C]"
    >
      {/* ------------------------------------------------------------------ */}
      {/* ARCHITECTURAL TOP RAIL (1px precision, zero floating pill clichés) */}
      {/* ------------------------------------------------------------------ */}
      <div className="border-b border-[#F3EFE7]/20 bg-[#0E0D0C] px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 font-mono text-[0.7rem] uppercase tracking-[0.16em]">
          <div className="flex items-center gap-4">
            <Link
              href="/lab"
              className="inline-flex items-center gap-1.5 border border-[#F3EFE7]/30 px-2.5 py-1 text-[#F3EFE7] transition-colors hover:border-[#E8A800] hover:bg-[#E8A800] hover:text-[#0E0D0C]"
            >
              <ArrowLeft weight={OV_ICON_WEIGHT} className="h-3 w-3" />
              <span>Lab</span>
            </Link>
            <span className="text-[#F3EFE7]/70">
              PROTOTYPE 08 · RECORD MONOGRAPH 2027
            </span>
          </div>

          <div className="flex items-center gap-5 text-[#F3EFE7]/70">
            <span className="hidden md:inline">6.5355°N BARIGA → 51.5030°N LONDON</span>
            <span className="border-l border-[#F3EFE7]/20 pl-4 text-[#E8A800]">
              THE O2 · {daysLeft} {hoursLeft} {minsLeft}
            </span>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* ACT I: PULL-OUT VINYL SLEEVE HERO                                  */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-b border-[#F3EFE7]/20 px-4 pt-10 pb-14 sm:px-8 lg:pt-14 lg:pb-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            {/* Left Editorial Typography */}
            <div className="lg:col-span-7">
              <div
                data-mono-hero
                className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.2em]"
              >
                <span className="bg-[#D9381E] px-2 py-0.5 font-bold text-[#F3EFE7]">
                  EDITION 2027
                </span>
                <span className="text-[#F3EFE7]/65">
                  SIX CHAPTERS · {stats.totalAlbums} PRESSINGS · {stats.totalSongs} RECORDINGS
                </span>
              </div>

              <h1
                data-mono-hero
                className="mt-5 font-display text-[clamp(4rem,13vw,10.5rem)] uppercase leading-[0.86] tracking-tight text-[#F3EFE7]"
              >
                OLAMIDÉ
              </h1>

              <p
                data-mono-hero
                className="mt-5 max-w-xl border-l-2 border-[#E8A800] pl-4 text-base leading-relaxed text-[#F3EFE7]/80 sm:text-lg"
              >
                A living record monograph from Bariga to The O2 Arena. Select any
                pressing year below to pull its sleeve and vinyl directly on stage.
              </p>

              {/* 6-Era Year Selector Rail */}
              <div data-mono-hero className="mt-8">
                <div className="mb-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-[#F3EFE7]/55">
                  Select Pressing Era
                </div>
                <div
                  className="grid grid-cols-3 border-t border-l border-[#F3EFE7]/25 sm:grid-cols-6"
                  role="group"
                  aria-label="Pull album sleeve by era"
                >
                  {eras.map((era) => {
                    const active = era.slug === heroEraSlug;
                    return (
                      <button
                        key={era.slug}
                        type="button"
                        onClick={() => setHeroEraSlug(era.slug)}
                        aria-pressed={active}
                        className={`border-r border-b border-[#F3EFE7]/25 px-3 py-3 text-left font-mono transition-colors ${
                          active
                            ? "bg-[#E8A800] text-[#0E0D0C]"
                            : "bg-[#0E0D0C] text-[#F3EFE7] hover:bg-[#F3EFE7]/10"
                        }`}
                      >
                        <span className="block text-[0.6rem] opacity-75">
                          0{era.order}
                        </span>
                        <span className="mt-0.5 block text-xs font-bold uppercase">
                          {era.years.split(" ")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div data-mono-hero className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#gatefold-shelf"
                  className="inline-flex items-center gap-2 border border-[#F3EFE7] bg-[#F3EFE7] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-widest text-[#0E0D0C] transition-colors hover:border-[#E8A800] hover:bg-[#E8A800]"
                >
                  <span>Open 16-Record Shelf</span>
                  <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="/songs"
                  className="inline-flex items-center gap-2 border border-[#F3EFE7]/35 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-widest text-[#F3EFE7] transition-colors hover:border-[#F3EFE7]"
                >
                  <span>Song Catalogue ({stats.totalSongs})</span>
                </Link>
              </div>
            </div>

            {/* Right Interactive Pull-Out Vinyl Sleeve Stage */}
            <div data-mono-hero className="lg:col-span-5">
              {heroEra && (
                <div className="border border-[#F3EFE7]/25 bg-[#161412] p-5 sm:p-6">
                  {/* Sleeve + Peeking 12" Vinyl Disc */}
                  <div className="relative mx-auto flex max-w-[360px] items-center">
                    {/* Album Jacket */}
                    <div className="relative z-10 aspect-square w-[78%] shrink-0 overflow-hidden border border-[#F3EFE7]/30 bg-[#0E0D0C]">
                      {heroEra.flagshipCover && (
                        <Image
                          src={heroEra.flagshipCover}
                          alt={`${heroEra.flagshipAlbumTitle} album jacket`}
                          fill
                          sizes="(min-width: 1024px) 24vw, 68vw"
                          className="object-cover"
                          priority
                        />
                      )}
                    </div>

                    {/* Peeking 12" Vinyl Record */}
                    <div
                      ref={vinylRef}
                      aria-hidden="true"
                      className="relative -ml-[28%] aspect-square w-[64%] shrink-0"
                    >
                      <svg viewBox="0 0 200 200" className="h-full w-full">
                        <circle
                          cx="100"
                          cy="100"
                          r="96"
                          fill="#121110"
                          stroke="#F3EFE7"
                          strokeOpacity="0.25"
                          strokeWidth="1.5"
                        />
                        {[86, 76, 66, 56, 46].map((r) => (
                          <circle
                            key={r}
                            cx="100"
                            cy="100"
                            r={r}
                            fill="none"
                            stroke="#F3EFE7"
                            strokeOpacity="0.12"
                            strokeWidth="0.9"
                          />
                        ))}
                        <circle cx="100" cy="100" r="30" fill="#E8A800" />
                        <circle cx="100" cy="100" r="6" fill="#0E0D0C" />
                      </svg>
                    </div>
                  </div>

                  {/* Sleeve Spec Footer */}
                  <div className="mt-5 border-t border-[#F3EFE7]/20 pt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="font-mono text-[0.65rem] uppercase tracking-widest text-[#E8A800]">
                          ERA 0{heroEra.order} · {heroEra.title}
                        </span>
                        <h2 className="mt-1 font-display text-2xl uppercase leading-none text-[#F3EFE7]">
                          {heroEra.flagshipAlbumTitle} ({heroEra.flagshipYear})
                        </h2>
                      </div>
                      <Link
                        href={`/albums/${heroEra.flagshipAlbumSlug}`}
                        className="inline-flex shrink-0 items-center gap-1 border border-[#F3EFE7]/30 px-2.5 py-1 font-mono text-[0.68rem] uppercase text-[#F3EFE7] transition-colors hover:border-[#E8A800] hover:bg-[#E8A800] hover:text-[#0E0D0C]"
                      >
                        <span>Sleeve</span>
                        <ArrowUpRight weight={OV_ICON_WEIGHT} className="h-3 w-3" />
                      </Link>
                    </div>
                    <p className="mt-2 font-mono text-[0.7rem] text-[#F3EFE7]/65">
                      {heroEra.albumsCount} releases · {heroEra.trackCount} album tracks ·{" "}
                      {heroEra.momentsCount} documented beats
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* ACT II: INTERACTIVE 16-RECORD GATEFOLD SPINE SHELF                 */}
      {/* ------------------------------------------------------------------ */}
      <section
        id="gatefold-shelf"
        className="bg-[#F3EFE7] px-4 py-16 text-[#0E0D0C] sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#0E0D0C] pb-5">
            <div>
              <span className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-[#0E0D0C]/70">
                ACT II · DISCOGRAPHY CRATE ({albums.length} PRESSINGS)
              </span>
              <h2 className="mt-1 font-display text-4xl uppercase leading-none sm:text-6xl">
                Gatefold Spine Shelf
              </h2>
            </div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#0E0D0C]/70">
              Select any spine OV-01 — OV-{String(albums.length).padStart(2, "0")} to pull open
            </p>
          </div>

          {/* Desktop Horizontal Interactive Spines (lg+) */}
          <div className="mt-8 hidden h-[420px] border-t border-b border-l border-[#0E0D0C] lg:flex">
            {albums.map((album) => {
              const isOpen = album.slug === activeSpineSlug;
              if (isOpen) {
                return (
                  <div
                    key={album.slug}
                    className="flex flex-[6] flex-col justify-between border-r border-[#0E0D0C] bg-[#0E0D0C] p-6 text-[#F3EFE7]"
                  >
                    <div className="flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-widest text-[#E8A800]">
                      <span>{album.catalogCode} · OPEN GATEFOLD</span>
                      <span>
                        {album.year} · {album.type}
                      </span>
                    </div>

                    <div className="my-auto grid grid-cols-12 items-center gap-6 py-4">
                      <div className="relative col-span-6 aspect-square overflow-hidden border border-[#F3EFE7]/25">
                        {album.cover && (
                          <Image
                            src={album.cover}
                            alt={`${album.title} cover art`}
                            fill
                            sizes="24vw"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="col-span-6 space-y-3">
                        <h3 className="font-display text-4xl uppercase leading-[0.92] text-[#F3EFE7]">
                          {album.title}
                        </h3>
                        <p className="font-mono text-xs uppercase text-[#F3EFE7]/70">
                          Era: {album.era.replace(/-/g, " ")}
                        </p>
                        <p className="font-mono text-xs uppercase text-[#F3EFE7]/70">
                          {album.trackCount} Numbered Tracks
                        </p>
                        <Link
                          href={`/albums/${album.slug}`}
                          className="mt-2 inline-flex items-center gap-1.5 border border-[#E8A800] bg-[#E8A800] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0E0D0C] transition-colors hover:bg-[#F3EFE7] hover:border-[#F3EFE7]"
                        >
                          <span>Inspect Record</span>
                          <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>

                    <div className="border-t border-[#F3EFE7]/15 pt-3 font-mono text-[0.65rem] uppercase tracking-widest text-[#F3EFE7]/55">
                      OlamideVerse Discography · Embeds Only
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={album.slug}
                  type="button"
                  onClick={() => setActiveSpineSlug(album.slug)}
                  aria-label={`Open ${album.title} (${album.year}) gatefold`}
                  className="flex flex-[0.75] flex-col items-center justify-between border-r border-[#0E0D0C] bg-[#F3EFE7] py-4 text-[#0E0D0C] transition-colors hover:bg-[#E8A800]"
                >
                  <span className="font-mono text-[0.62rem] font-bold">
                    {album.catalogCode}
                  </span>
                  <span className="font-display text-sm uppercase tracking-wider [writing-mode:vertical-rl] rotate-180">
                    {album.title}
                  </span>
                  <span className="font-mono text-[0.62rem] opacity-75">
                    {String(album.year).slice(2)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile & Tablet Vertical Spine Accordion (< lg) */}
          <div className="mt-6 divide-y divide-[#0E0D0C]/25 border border-[#0E0D0C] lg:hidden">
            {albums.map((album) => {
              const isOpen = album.slug === activeSpineSlug;
              return (
                <div key={album.slug} className={isOpen ? "bg-[#0E0D0C] text-[#F3EFE7]" : "bg-[#F3EFE7]"}>
                  <button
                    type="button"
                    onClick={() => setActiveSpineSlug(album.slug)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-mono text-[0.65rem] opacity-70">
                        {album.catalogCode}
                      </span>
                      <span className="truncate font-display text-xl uppercase">
                        {album.title}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-xs">
                      {album.year}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="grid grid-cols-12 items-center gap-4 border-t border-[#F3EFE7]/15 p-4">
                      <div className="relative col-span-5 aspect-square overflow-hidden border border-[#F3EFE7]/25">
                        {album.cover && (
                          <Image
                            src={album.cover}
                            alt={`${album.title} cover art`}
                            fill
                            sizes="38vw"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="col-span-7 space-y-2">
                        <p className="font-mono text-[0.68rem] uppercase text-[#E8A800]">
                          {album.type} · {album.trackCount} tracks
                        </p>
                        <p className="font-mono text-[0.68rem] uppercase text-[#F3EFE7]/70">
                          {album.era.replace(/-/g, " ")}
                        </p>
                        <Link
                          href={`/albums/${album.slug}`}
                          className="inline-flex items-center gap-1 border border-[#E8A800] bg-[#E8A800] px-3 py-1.5 font-mono text-[0.68rem] font-bold uppercase text-[#0E0D0C]"
                        >
                          <span>Open Album</span>
                          <ArrowRight weight={OV_ICON_WEIGHT} className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* ACT III: SCROLL-SYNCED 6-ERA MONOGRAPH                             */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-y border-[#F3EFE7]/20 bg-[#0E0D0C] px-4 py-16 text-[#F3EFE7] sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left Sticky Folio Tracker */}
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-24">
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-[#E8A800]">
                  ACT III · SCROLL-SYNCED MONOGRAPH
                </span>
                <div className="mt-3 flex items-baseline gap-4">
                  <span className="font-display text-7xl leading-none text-[#F3EFE7] sm:text-8xl">
                    0{scrollEra?.order ?? 1}
                  </span>
                  <span className="font-mono text-xs uppercase text-[#F3EFE7]/55">
                    / 0{eras.length} · {scrollEra?.years}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-4xl uppercase leading-none text-[#F3EFE7]">
                  {scrollEra?.title}
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[#F3EFE7]/75">
                  {scrollEra?.thesis}
                </p>

                {/* Chapter Jump Strip */}
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {eras.map((era) => {
                    const active = era.order === scrollEraOrder;
                    return (
                      <a
                        key={era.slug}
                        href={`#era-plate-${era.slug}`}
                        className={`border px-2.5 py-1 font-mono text-[0.68rem] uppercase transition-colors ${
                          active
                            ? "border-[#E8A800] bg-[#E8A800] font-bold text-[#0E0D0C]"
                            : "border-[#F3EFE7]/25 text-[#F3EFE7]/75 hover:border-[#F3EFE7]"
                        }`}
                      >
                        0{era.order} · {era.title}
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Scrolling Era Plates */}
            <div className="space-y-8 lg:col-span-7">
              {eras.map((era) => (
                <article
                  key={era.slug}
                  id={`era-plate-${era.slug}`}
                  data-era-plate
                  data-era-order={era.order}
                  className="border border-[#F3EFE7]/20 bg-[#151311] p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3EFE7]/15 pb-3 font-mono text-[0.68rem] uppercase tracking-widest">
                    <span className="text-[#E8A800]">
                      CHAPTER 0{era.order} · {era.years}
                    </span>
                    <span className="text-[#F3EFE7]/60">
                      {era.albumsCount} releases · {era.trackCount} tracks
                    </span>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-12 sm:items-start">
                    {era.flagshipCover && (
                      <div className="relative aspect-square overflow-hidden border border-[#F3EFE7]/20 sm:col-span-4">
                        <Image
                          src={era.flagshipCover}
                          alt={`${era.flagshipAlbumTitle} cover art`}
                          fill
                          sizes="(min-width: 640px) 18vw, 80vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className={era.flagshipCover ? "sm:col-span-8" : "sm:col-span-12"}>
                      <h3 className="font-display text-3xl uppercase leading-none text-[#F3EFE7]">
                        {era.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#F3EFE7]/80">
                        {era.firstMomentBody}
                      </p>
                      <blockquote className="mt-4 border-l-2 border-[#D9381E] pl-3 text-xs italic text-[#F3EFE7]/65">
                        &ldquo;{era.pullQuote}&rdquo;
                      </blockquote>
                      <div className="mt-5">
                        <Link
                          href={`/eras/${era.slug}`}
                          className="inline-flex items-center gap-1.5 border border-[#F3EFE7]/35 px-3.5 py-1.5 font-mono text-[0.7rem] font-bold uppercase tracking-wider text-[#F3EFE7] transition-colors hover:border-[#E8A800] hover:bg-[#E8A800] hover:text-[#0E0D0C]"
                        >
                          <span>Read {era.title}</span>
                          <ArrowRight weight={OV_ICON_WEIGHT} className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* ACT IV: SOUND & LIVING YORUBA BROADSHEET                           */}
      {/* ------------------------------------------------------------------ */}
      <section className="bg-[#F3EFE7] px-4 py-16 text-[#0E0D0C] sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-12">
          {/* Left: 2026 Catalogue Dispatches */}
          <div className="lg:col-span-6 lg:border-r lg:border-[#0E0D0C]/25 lg:pr-10">
            <div className="flex items-baseline justify-between border-b border-[#0E0D0C] pb-4">
              <div>
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-[#0E0D0C]/70">
                  ACT IV-A · LATEST DISPATCHES
                </span>
                <h2 className="mt-1 font-display text-3xl uppercase leading-none sm:text-4xl">
                  Catalogue Index
                </h2>
              </div>
              <Link
                href="/songs"
                className="font-mono text-xs font-bold uppercase underline underline-offset-4 hover:text-[#D9381E]"
              >
                All {stats.totalSongs} Cuts →
              </Link>
            </div>

            <div className="mt-4 divide-y divide-[#0E0D0C]/20 border-b border-[#0E0D0C]/20">
              {latestSongs.map((song, idx) => (
                <div
                  key={song.id}
                  className="flex items-center justify-between gap-4 px-2 py-3 transition-colors hover:bg-[#0E0D0C] hover:text-[#F3EFE7]"
                >
                  <div className="flex min-w-0 items-baseline gap-4">
                    <span className="font-mono text-[0.68rem] opacity-65">
                      0{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-sm">{song.title}</p>
                      <p className="truncate font-mono text-[0.68rem] opacity-75">
                        {song.artists ? `with ${song.artists}` : "Solo"} · {song.type}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-bold">
                    {song.year}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between font-mono text-xs text-[#0E0D0C]/75">
              <span>
                {stats.verifiedSongs}/{stats.totalSongs} verified ({verifiedPct}%)
              </span>
              <span>
                Spotify {stats.spotifyCount} · YouTube {stats.youtubeCount}
              </span>
            </div>
          </div>

          {/* Right: Interactive Yoruba Type Specimen */}
          <div className="lg:col-span-6 lg:pl-2">
            <div className="flex items-baseline justify-between border-b border-[#0E0D0C] pb-4">
              <div>
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-[#0E0D0C]/70">
                  ACT IV-B · YORÙBÁ TYPE SPECIMEN
                </span>
                <h2 className="mt-1 font-display text-3xl uppercase leading-none sm:text-4xl">
                  Street Lingo Foundry
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepSlang(-1)}
                  aria-label="Previous Yoruba term"
                  className="border border-[#0E0D0C] px-2.5 py-1 font-mono text-xs font-bold uppercase hover:bg-[#0E0D0C] hover:text-[#F3EFE7]"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => stepSlang(1)}
                  aria-label="Next Yoruba term"
                  className="border border-[#0E0D0C] px-2.5 py-1 font-mono text-xs font-bold uppercase hover:bg-[#0E0D0C] hover:text-[#F3EFE7]"
                >
                  Next
                </button>
              </div>
            </div>

            {currentSlang && (
              <div
                aria-live="polite"
                className="mt-5 border border-[#0E0D0C] bg-white p-6"
              >
                <div className="flex items-center justify-between font-mono text-[0.68rem] uppercase text-[#0E0D0C]/65">
                  <span>
                    SPECIMEN {String(slangIndex + 1).padStart(2, "0")} /{" "}
                    {String(slang.length).padStart(2, "0")}
                  </span>
                  <span>
                    {currentSlang.songTitle} ({currentSlang.year})
                  </span>
                </div>

                <p className="mt-6 font-display text-[clamp(2.5rem,6vw,4.5rem)] uppercase leading-none text-[#0E0D0C]">
                  {currentSlang.term}
                </p>

                <div className="mt-4 flex flex-wrap gap-3 border-y border-[#0E0D0C]/15 py-2.5 font-mono text-xs">
                  <span>/{currentSlang.phonetic}/</span>
                  <span className="opacity-45">·</span>
                  <span>Literal: &ldquo;{currentSlang.literal}&rdquo;</span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#0E0D0C]/85">
                  {currentSlang.meaning}
                </p>

                <div className="mt-5 flex justify-end">
                  <Link
                    href="/slang"
                    className="inline-flex items-center gap-1.5 border border-[#0E0D0C] bg-[#0E0D0C] px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#F3EFE7] hover:bg-[#E8A800] hover:text-[#0E0D0C]"
                  >
                    <span>Open Lexicon</span>
                    <ArrowRight weight={OV_ICON_WEIGHT} className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* ACT V: ARCHITECTURAL 2027 HORIZON FINALE                           */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-t border-[#F3EFE7]/20 bg-[#0E0D0C] px-4 py-16 text-[#F3EFE7] sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-xs uppercase tracking-[0.2em] text-[#F3EFE7]/70">
            <span>BARIGA, LAGOS · 6.5355°N</span>
            <span className="hidden flex-1 border-b border-dashed border-[#F3EFE7]/30 sm:block" />
            <span className="text-[#E8A800]">5,003 KM · HEADLINE ROUTE</span>
            <span className="hidden flex-1 border-b border-dashed border-[#F3EFE7]/30 sm:block" />
            <span>THE O2, LONDON · 51.5030°N</span>
          </div>

          <div className="mt-10 grid gap-8 border-y border-[#F3EFE7]/20 py-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#D9381E]">
                NEXT LANDMARK DATE
              </span>
              <div className="mt-2 font-display text-[clamp(3.25rem,9vw,7.5rem)] leading-[0.88] text-[#F3EFE7]">
                25 · 03 · 2027
              </div>
            </div>
            <div className="space-y-3 lg:col-span-5 lg:border-l lg:border-[#F3EFE7]/20 lg:pl-8">
              <div className="font-mono text-xs uppercase tracking-widest text-[#E8A800]">
                COUNTDOWN: {daysLeft} · {hoursLeft} · {minsLeft}
              </div>
              <p className="text-sm leading-relaxed text-[#F3EFE7]/75">
                Backed by {stats.influenceNodes} artists and {stats.influenceEdges}{" "}
                documented connections across Coded Tunes, YBNL Nation, and EMPIRE.
              </p>
              <div className="flex flex-wrap gap-2 pt-2 font-mono text-[0.7rem] uppercase">
                {[
                  { href: "/eras", label: "Eras" },
                  { href: "/albums", label: "Albums" },
                  { href: "/songs", label: "Songs" },
                  { href: "/influence", label: "Influence" },
                  { href: "/impact", label: "Impact" },
                  { href: "/lab", label: "Lab Index" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="border border-[#F3EFE7]/30 px-3 py-1.5 text-[#F3EFE7] transition-colors hover:border-[#E8A800] hover:bg-[#E8A800] hover:text-[#0E0D0C]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
