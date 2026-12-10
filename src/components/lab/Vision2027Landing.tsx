"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Disc,
  Flame,
  GlobeHemisphereWest,
  Sparkle,
  VinylRecord,
  Waves,
} from "@phosphor-icons/react";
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
  flagshipCover: string | null;
}

export interface VisionAlbum {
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

type PeriodFilter = "all" | "2011-2013" | "2014-2017" | "2018-2020" | "2021-2026";

const PERIOD_FILTERS: Array<{ id: PeriodFilter; label: string }> = [
  { id: "all", label: "All 16 Releases" },
  { id: "2011-2013", label: "2011–2013" },
  { id: "2014-2017", label: "2014–2017" },
  { id: "2018-2020", label: "2018–2020" },
  { id: "2021-2026", label: "2021–2026" },
];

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
  const heroRef = useRef<HTMLElement>(null);
  const spotlightCardRef = useRef<HTMLDivElement>(null);
  const albumGridRef = useRef<HTMLDivElement>(null);

  const [activeEraSlug, setActiveEraSlug] = useState<string>(
    eras[eras.length - 1]?.slug ?? "legacy",
  );
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("all");

  const countdownRaw = useSyncExternalStore(
    subscribeMinute,
    getCountdownSnapshot,
    () => "---d:--h:--m",
  );
  const [daysLeft, hoursLeft, minsLeft] = countdownRaw.split(":");

  const activeEra =
    eras.find((e) => e.slug === activeEraSlug) ?? eras[eras.length - 1];

  const latestAlbum =
    albums.find((a) => a.slug === "time-and-space") ?? albums[albums.length - 1];

  const filteredAlbums = albums.filter((album) => {
    if (periodFilter === "all") return true;
    if (periodFilter === "2011-2013") return album.year <= 2013;
    if (periodFilter === "2014-2017") return album.year >= 2014 && album.year <= 2017;
    if (periodFilter === "2018-2020") return album.year >= 2018 && album.year <= 2020;
    return album.year >= 2021;
  });

  const verifiedPct = Math.round(
    (stats.verifiedSongs / Math.max(stats.totalSongs, 1)) * 100,
  );

  // Initial kinetic entrance & ScrollTrigger reveals (reduced-motion safe)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-v27-hero]", {
          y: 36,
          opacity: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform",
        });

        gsap.utils.toArray<HTMLElement>("[data-v27-reveal]").forEach((el) => {
          gsap.from(el, {
            y: 32,
            opacity: 0,
            duration: 0.75,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          });
        });

        gsap.fromTo(
          "[data-v27-meter]",
          { scaleX: 0 },
          {
            scaleX: 1,
            transformOrigin: "left center",
            duration: 1.0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "[data-v27-meter]",
              start: "top 88%",
              once: true,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // Spotlight transition on era selection
  useEffect(() => {
    const card = spotlightCardRef.current;
    if (!card) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          card,
          { opacity: 0.35, y: 14 },
          { opacity: 1, y: 0, duration: 0.42, ease: "power3.out" },
        );
      });
    }, card);
    return () => ctx.revert();
  }, [activeEraSlug]);

  // Subtle stagger on discography filter switch
  useEffect(() => {
    const grid = albumGridRef.current;
    if (!grid) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          grid.children,
          { opacity: 0.25, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.38,
            stagger: 0.03,
            ease: "power2.out",
            clearProps: "transform",
          },
        );
      });
    }, grid);
    return () => ctx.revert();
  }, [periodFilter]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty("--mx", `${x.toFixed(1)}%`);
    el.style.setProperty("--my", `${y.toFixed(1)}%`);
  };

  return (
    <div
      ref={rootRef}
      className="min-h-screen bg-[#09090B] text-zinc-100 selection:bg-[#F5B301] selection:text-[#09090B]"
    >
      {/* ------------------------------------------------------------------ */}
      {/* FLOATING FROSTED NAVIGATION PILL                                   */}
      {/* ------------------------------------------------------------------ */}
      <div className="sticky top-3 z-20 mx-auto max-w-5xl px-4 pt-4">
        <nav
          aria-label="2027 prototype sections"
          className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-white/15 bg-[#111116]/85 px-4 py-2 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
        >
          <div className="flex items-center gap-2.5">
            <Link
              href="/lab"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/15"
            >
              <ArrowLeft weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
              <span>Lab Index</span>
            </Link>
            <span className="hidden font-mono text-[0.68rem] uppercase tracking-widest text-[#F5B301] sm:inline">
              PROTOTYPE 08 · 2027 VISION
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1 text-xs">
            {[
              { href: "#v27-eras", label: "Eras" },
              { href: "#v27-vault", label: "Discography" },
              { href: "#v27-bento", label: "Living Index" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-1 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/albums/time-and-space"
              className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#F5B301] px-3.5 py-1 text-xs font-bold text-[#09090B] transition-transform hover:scale-[1.03]"
            >
              <span>Time &amp; Space</span>
              <ArrowRight weight={OV_ICON_WEIGHT} className="h-3 w-3" />
            </Link>
          </div>
        </nav>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 1. KINETIC OBSIDIAN HERO                                           */}
      {/* ------------------------------------------------------------------ */}
      <section
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        className="relative overflow-hidden px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-24"
        style={
          {
            "--mx": "62%",
            "--my": "32%",
          } as React.CSSProperties
        }
      >
        {/* Pointer-reactive ambient gold/indigo aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            background:
              "radial-gradient(640px circle at var(--mx) var(--my), rgba(245, 179, 1, 0.16), transparent 60%), radial-gradient(720px circle at 18% 82%, rgba(31, 42, 99, 0.35), transparent 65%)",
          }}
        />
        {/* Subtle micro-grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        <div className="relative mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left Headline Column */}
            <div className="lg:col-span-7">
              <div
                data-v27-hero
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[0.7rem] font-mono uppercase tracking-[0.18em] text-zinc-300 backdrop-blur-md"
              >
                <span className="h-2 w-2 rounded-full bg-[#F5B301] motion-safe:animate-pulse" />
                <span>2027 DIRECTION · BARIGA → THE O2 LONDON</span>
              </div>

              <h1
                data-v27-hero
                className="mt-6 font-display text-[clamp(3.25rem,8.5vw,7.5rem)] uppercase leading-[0.88] tracking-tight text-white"
              >
                OLAMIDÉ{" "}
                <span className="block bg-gradient-to-r from-[#F5B301] via-[#FDE68A] to-[#F59E0B] bg-clip-text text-transparent">
                  LIVING ARCHIVE
                </span>
              </h1>

              <p
                data-v27-hero
                className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg"
              >
                Sixteen years of Lagos street-hop, sixteen releases from{" "}
                <em>Rapsodi</em> to <em>Time and Space</em>, and a dynasty heading
                to London&apos;s O2 Arena in March 2027—reimagined on an obsidian
                kinetic stage.
              </p>

              <div data-v27-hero className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/albums"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#09090B] transition-all hover:bg-[#F5B301]"
                >
                  <span>Explore 16 Releases</span>
                  <ArrowRight weight={OV_ICON_WEIGHT} className="h-4 w-4" />
                </Link>
                <Link
                  href="/songs"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-[#F5B301]/70 hover:bg-white/10"
                >
                  <span>Browse {stats.totalSongs} Songs</span>
                </Link>
              </div>
            </div>

            {/* Right Floating Glass Album Card + O2 Countdown */}
            <div data-v27-hero className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-white/[0.04] p-5 backdrop-blur-xl shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
                <div className="flex items-center justify-between text-[0.68rem] font-mono uppercase tracking-widest text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 text-[#F5B301]">
                    <Sparkle weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                    <span>Latest Release · Nov 2026</span>
                  </span>
                  <span>{latestAlbum?.trackCount ?? 10} Tracks</span>
                </div>

                {latestAlbum?.cover && (
                  <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10">
                    <Image
                      src={latestAlbum.cover}
                      alt={`${latestAlbum.title} cover art`}
                      fill
                      sizes="(min-width: 1024px) 38vw, 92vw"
                      className="object-cover transition-transform duration-700 hover:scale-105"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/20 to-transparent" />
                    <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3">
                      <div>
                        <p className="font-mono text-[0.65rem] uppercase tracking-widest text-[#F5B301]">
                          YBNL Nation / EMPIRE
                        </p>
                        <p className="font-display text-3xl uppercase leading-none text-white">
                          {latestAlbum.title}
                        </p>
                      </div>
                      <Link
                        href={`/albums/${latestAlbum.slug}`}
                        className="rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#F5B301] hover:text-[#09090B]"
                      >
                        Open →
                      </Link>
                    </div>
                  </div>
                )}

                {/* O2 Arena 2027 Countdown Module */}
                <div className="mt-4 rounded-2xl border border-white/10 bg-[#0D0D12] p-4">
                  <div className="flex items-center justify-between text-[0.68rem] font-mono uppercase tracking-widest text-zinc-400">
                    <span>Headline: The O2 London</span>
                    <span className="text-[#F5B301]">25 Mar 2027</span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    {[
                      { val: daysLeft, unit: "Days" },
                      { val: hoursLeft, unit: "Hours" },
                      { val: minsLeft, unit: "Mins" },
                    ].map((cell) => (
                      <div
                        key={cell.unit}
                        className="rounded-xl border border-white/10 bg-white/[0.03] py-2.5"
                      >
                        <div className="font-display text-2xl text-white">
                          {cell.val}
                        </div>
                        <div className="font-mono text-[0.6rem] uppercase tracking-widest text-zinc-400">
                          {cell.unit}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 2. KINETIC MARQUEE RIBBON                                          */}
      {/* ------------------------------------------------------------------ */}
      <div className="border-y border-white/10 bg-white/[0.02] py-3 overflow-hidden">
        <div className="ov-marquee-track flex w-max gap-10 whitespace-nowrap font-mono text-xs uppercase tracking-[0.22em] text-zinc-400">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10">
              <span>ỌLÁMÍDÉ ÀDÌSÁ</span>
              <span className="text-[#F5B301]">✦</span>
              <span>TIME AND SPACE (2026)</span>
              <span className="text-[#F5B301]">✦</span>
              <span>BARIGA TO THE O2 ARENA 2027</span>
              <span className="text-[#F5B301]">✦</span>
              <span>DÚRÓṢỌ̀KẸ́ · ṢỌ́RỌ̀ NÍYẸN</span>
              <span className="text-[#F5B301]">✦</span>
              <span>{stats.totalAlbums} RELEASES · {stats.totalSongs} CATALOGUE CUTS</span>
              <span className="text-[#F5B301]">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 3. INTERACTIVE 6-ERA SPOTLIGHT STAGE                               */}
      {/* ------------------------------------------------------------------ */}
      <section
        id="v27-eras"
        data-v27-reveal
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#F5B301]">
              01 · Career Choreography
            </span>
            <h2 className="mt-2 font-display text-4xl uppercase leading-none text-white sm:text-5xl">
              Six Chapters in Motion
            </h2>
          </div>
          <Link
            href="/eras"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-200 transition-colors hover:border-[#F5B301] hover:text-[#F5B301]"
          >
            <span>All Era Chapters</span>
            <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Left Rail */}
          <div className="space-y-2 lg:col-span-5">
            {eras.map((era) => {
              const selected = era.slug === activeEraSlug;
              return (
                <button
                  key={era.slug}
                  type="button"
                  onClick={() => setActiveEraSlug(era.slug)}
                  aria-pressed={selected}
                  className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? "border-[#F5B301]/70 bg-white/[0.08] shadow-[0_0_32px_rgba(245,179,1,0.12)]"
                      : "border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`font-mono text-xs font-bold ${
                        selected ? "text-[#F5B301]" : "text-zinc-500"
                      }`}
                    >
                      0{era.order}
                    </span>
                    <div>
                      <div className="font-display text-2xl uppercase leading-none text-white">
                        {era.title}
                      </div>
                      <div className="mt-1 font-mono text-[0.7rem] uppercase text-zinc-400">
                        {era.years}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[0.68rem] text-zinc-300">
                    {era.albumsCount} rel · {era.trackCount} trk
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Spotlight Stage */}
          <div className="lg:col-span-7">
            {activeEra && (
              <div
                ref={spotlightCardRef}
                aria-live="polite"
                className="flex h-full flex-col justify-between rounded-3xl border border-white/15 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-6 sm:p-8"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-full bg-[#F5B301] px-3 py-1 font-mono text-[0.68rem] font-bold uppercase tracking-wider text-[#09090B]">
                      Chapter 0{activeEra.order} · {activeEra.years}
                    </span>
                    <span className="font-mono text-xs uppercase text-zinc-400">
                      {activeEra.momentsCount} Timeline Beats
                    </span>
                  </div>

                  {activeEra.flagshipCover && (
                    <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10">
                      <Image
                        src={activeEra.flagshipCover}
                        alt={`${activeEra.flagshipAlbumTitle} cover art`}
                        fill
                        sizes="(min-width: 1024px) 52vw, 94vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-4 font-mono text-xs uppercase tracking-wider text-zinc-200">
                        Flagship Record:{" "}
                        <span className="font-bold text-[#F5B301]">
                          {activeEra.flagshipAlbumTitle}
                        </span>
                      </div>
                    </div>
                  )}

                  <h3 className="mt-6 font-display text-3xl uppercase text-white sm:text-4xl">
                    {activeEra.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                    {activeEra.thesis}
                  </p>
                  <blockquote className="mt-4 border-l-2 border-[#F5B301] pl-4 text-xs italic text-zinc-400 sm:text-sm">
                    &ldquo;{activeEra.pullQuote}&rdquo;
                  </blockquote>
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">
                  <Link
                    href={`/eras/${activeEra.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#09090B] transition-colors hover:bg-[#F5B301]"
                  >
                    <span>Enter {activeEra.title}</span>
                    <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/albums/${activeEra.flagshipAlbumSlug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-200 transition-colors hover:border-white/50"
                  >
                    <span>Open {activeEra.flagshipAlbumTitle}</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 4. FILTERABLE 16-ALBUM VAULT SHELF                                 */}
      {/* ------------------------------------------------------------------ */}
      <section
        id="v27-vault"
        data-v27-reveal
        className="border-t border-white/10 bg-[#0D0D12] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#F5B301]">
                02 · Discography Vault
              </span>
              <h2 className="mt-2 font-display text-4xl uppercase leading-none text-white sm:text-5xl">
                Sixteen Releases on Glass
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter releases by period">
              {PERIOD_FILTERS.map((f) => {
                const active = periodFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setPeriodFilter(f.id)}
                    aria-pressed={active}
                    className={`rounded-full border px-3.5 py-1.5 font-mono text-xs uppercase transition-colors ${
                      active
                        ? "border-[#F5B301] bg-[#F5B301] font-bold text-[#09090B]"
                        : "border-white/15 bg-white/[0.03] text-zinc-300 hover:border-white/35"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            ref={albumGridRef}
            className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {filteredAlbums.map((album) => (
              <Link
                key={album.slug}
                href={`/albums/${album.slug}`}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-3 transition-all hover:-translate-y-1 hover:border-[#F5B301]/60 hover:bg-white/[0.06]"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-zinc-900">
                  {album.cover ? (
                    <Image
                      src={album.cover}
                      alt={`${album.title} cover art`}
                      fill
                      sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <VinylRecord className="h-10 w-10 text-zinc-600" />
                    </div>
                  )}
                  <span className="absolute top-2.5 right-2.5 rounded-full bg-[#09090B]/80 px-2.5 py-0.5 font-mono text-[0.65rem] font-bold text-[#F5B301] backdrop-blur-md">
                    {album.year}
                  </span>
                </div>

                <div className="mt-3 px-1 pb-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-display text-xl uppercase text-white group-hover:text-[#F5B301]">
                      {album.title}
                    </h3>
                    <ArrowRight
                      weight={OV_ICON_WEIGHT}
                      className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:text-[#F5B301]"
                    />
                  </div>
                  <p className="mt-1 font-mono text-[0.68rem] uppercase text-zinc-400">
                    {album.type} · {album.trackCount} tracks
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 5. ASYMMETRIC GLASS BENTO MATRIX                                   */}
      {/* ------------------------------------------------------------------ */}
      <section
        id="v27-bento"
        data-v27-reveal
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mb-10">
          <span className="font-mono text-xs uppercase tracking-widest text-[#F5B301]">
            03 · Living Ecosystem
          </span>
          <h2 className="mt-2 font-display text-4xl uppercase leading-none text-white sm:text-5xl">
            Songs, Dynasty &amp; Street Language
          </h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Card A: Songs Ledger (7 cols) */}
          <div className="rounded-3xl border border-white/15 bg-white/[0.03] p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-[#F5B301]">
                <Disc weight={OV_ICON_WEIGHT} className="h-4 w-4" />
                <span>Songs Catalogue</span>
              </span>
              <span className="font-mono text-xs text-zinc-400">
                {stats.verifiedSongs} / {stats.totalSongs} Verified ({verifiedPct}%)
              </span>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                data-v27-meter
                className="h-full rounded-full bg-gradient-to-r from-[#F5B301] to-[#FDE68A]"
                style={{ width: `${verifiedPct}%` }}
              />
            </div>

            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              {latestSongs.map((song) => (
                <div
                  key={song.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0D0D12] px-3.5 py-2.5"
                >
                  <div className="min-w-0 pr-2">
                    <div className="truncate text-sm font-semibold text-white">
                      {song.title}
                    </div>
                    <div className="truncate font-mono text-[0.68rem] text-zinc-400">
                      {song.artists ? `ft. / ${song.artists}` : "Solo"} · {song.type}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[0.68rem] text-[#F5B301]">
                    {song.year}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <span className="font-mono text-xs text-zinc-400">
                Spotify {stats.spotifyCount} · YouTube {stats.youtubeCount} · Embeds only
              </span>
              <Link
                href="/songs"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F5B301] hover:underline"
              >
                <span>Open Full Catalogue</span>
                <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Card B: YBNL Dynasty Pulse (5 cols) */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/15 bg-gradient-to-b from-[#1F2A63]/35 to-white/[0.02] p-6 sm:p-8 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-[#F5B301]">
                <Flame weight={OV_ICON_WEIGHT} className="h-4 w-4" />
                <span>YBNL Dynasty</span>
              </span>
              <h3 className="mt-2 font-display text-3xl uppercase text-white">
                {stats.influenceNodes} Artists · {stats.influenceEdges} Links
              </h3>
              <p className="mt-2 text-sm text-zinc-300">
                From Coded Tunes and Dagrin&apos;s lineage to Fireboy DML, Asake,
                and EMPIRE global distribution.
              </p>
            </div>

            <svg
              viewBox="0 0 280 150"
              className="my-4 w-full"
              role="img"
              aria-label="Concentric YBNL influence node pulse"
            >
              <circle cx="140" cy="75" r="64" fill="none" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 4" />
              <circle cx="140" cy="75" r="38" fill="none" stroke="rgba(245,179,1,0.38)" />
              <circle cx="140" cy="75" r="14" fill="#F5B301" />
              <text x="140" y="78" textAnchor="middle" fontFamily="monospace" fontSize="8" fontWeight="700" fill="#09090B">
                YBNL
              </text>
              {[
                { x: 78, y: 52, name: "ID Cabasa" },
                { x: 204, y: 46, name: "Fireboy DML" },
                { x: 214, y: 102, name: "Asake" },
                { x: 70, y: 106, name: "Wizkid" },
              ].map((pt) => (
                <g key={pt.name}>
                  <line x1="140" y1="75" x2={pt.x} y2={pt.y} stroke="rgba(255,255,255,0.22)" />
                  <circle cx={pt.x} cy={pt.y} r="4.5" fill="#F4EFE6" />
                  <text
                    x={pt.x}
                    y={pt.y + 14}
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontSize="8"
                    fill="#D4D4D8"
                  >
                    {pt.name}
                  </text>
                </g>
              ))}
            </svg>

            <Link
              href="/influence"
              className="inline-flex items-center justify-between rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-[#F5B301] hover:text-[#F5B301]"
            >
              <span>Inspect Influence Graph</span>
              <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Card C: Bariga -> O2 Telemetry (5 cols) */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/15 bg-white/[0.03] p-6 sm:p-8 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-[#F5B301]">
                <GlobeHemisphereWest weight={OV_ICON_WEIGHT} className="h-4 w-4" />
                <span>2027 Trajectory</span>
              </span>
              <h3 className="mt-2 font-display text-3xl uppercase text-white">
                Bariga → The O2 Arena
              </h3>
              <p className="mt-2 text-sm text-zinc-300">
                Following the sold-out OVO Arena Wembley night (Nov 2025), Olamide
                headlines London&apos;s O2 Arena on 25 March 2027.
              </p>
            </div>

            <div className="my-6 rounded-2xl border border-white/10 bg-[#0D0D12] p-4 font-mono text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>6.5355° N · ORIGIN</span>
                <span>51.5030° N · 2027</span>
              </div>
              <div className="mt-2 flex items-center justify-between font-bold text-white">
                <span>BARIGA, LAGOS</span>
                <span className="text-[#F5B301]">─────────✈</span>
                <span>LONDON O2</span>
              </div>
            </div>

            <Link
              href="/impact"
              className="inline-flex items-center justify-between rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-[#F5B301] hover:text-[#F5B301]"
            >
              <span>Open Impact Map</span>
              <Compass weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Card D: Street Lingo Lexicon (7 cols) */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/15 bg-white/[0.03] p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-[#F5B301]">
                  <Waves weight={OV_ICON_WEIGHT} className="h-4 w-4" />
                  <span>Street Lingo Lexicon</span>
                </span>
                <span className="font-mono text-xs text-zinc-400">
                  Yoruba Diacritics Preserved
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {slang.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-white/10 bg-[#0D0D12] p-4"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-2xl uppercase text-[#F5B301]">
                        {entry.term}
                      </span>
                      <span className="font-mono text-[0.68rem] text-zinc-400">
                        {entry.year}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[0.68rem] text-zinc-400">
                      /{entry.phonetic}/ · &ldquo;{entry.literal}&rdquo;
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-300">
                      {entry.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
              <Link
                href="/slang"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F5B301] hover:underline"
              >
                <span>Open Full Street Lingo</span>
                <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 6. CLOSING 2027 MANIFESTO                                          */}
      {/* ------------------------------------------------------------------ */}
      <section
        data-v27-reveal
        className="border-t border-white/10 bg-gradient-to-b from-[#09090B] to-[#12121A] px-4 py-20 text-center sm:px-6"
      >
        <div className="mx-auto max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#F5B301]">
            OLAMIDEVERSE · 2027 VISION CONCEPT
          </p>
          <h2 className="mt-4 font-display text-4xl uppercase leading-[0.95] text-white sm:text-6xl">
            &ldquo;The archive doesn&apos;t end — it just runs out of past tense.&rdquo;
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/eras"
              className="rounded-full bg-[#F5B301] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#09090B] transition-transform hover:scale-[1.03]"
            >
              Read the Eras
            </Link>
            <Link
              href="/lab"
              className="rounded-full border border-white/20 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-white/50"
            >
              Back to Lab Showcase
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
