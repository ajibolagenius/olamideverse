"use client";

import OnThisDay from "@/components/home/OnThisDay";
import type { Anniversary } from "@/lib/anniversaries";

import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  ArrowsOutSimple,
  ArrowUpRight,
  Cpu,
  ShieldWarning,
} from "@phosphor-icons/react";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import { Pause, Play } from "@phosphor-icons/react";
import type { PlayerTrack } from "@/components/player/PlayerDock";
import PlayButton from "@/components/studio/PlayButton";
import {
  EraRackFigure,
  SOURCES,
  SourceRackFigure,
  TallyFigure,
  type SourceId,
} from "@/components/home/ArchiveFigures";

gsap.registerPlugin(ScrollTrigger);

export interface StudioEra {
  cue: PlayerTrack | null;
  slug: string;
  title: string;
  years: string;
  order: number;
  thesis: string;
  pullQuote: string;
  momentsCount: number;
  albumsCount: number;
  trackCount: number;
  albumTitles: string[];
  flagshipAlbumSlug: string;
  flagshipAlbumTitle: string;
  flagshipYear: number;
  flagshipCover: string | null;
  firstMomentBody: string;
}

export interface StudioAlbum {
  cue: PlayerTrack | null;
  catalogCode: string;
  slug: string;
  title: string;
  year: number;
  era: string;
  type: string;
  trackCount: number;
  cover: string | null;
}

export interface StudioEmbedMetrics {
  spotifyCount: number;
  youtubeCount: number;
  audiomackCount: number;
  appleMusicCount: number;
  multiProviderCount: number;
  playableCount: number;
  totalSongs: number;
  albumTrackCount: number;
  catalogEntryCount: number;
}

export interface StudioTierSample {
  id: string;
  title: string;
  year: number;
  artists?: string;
  type: string;
}

export interface StudioVerificationTier {
  count: number;
  pct: number;
  samples: StudioTierSample[];
}

export interface StudioVerificationTiers {
  verified: StudioVerificationTier;
  documented: StudioVerificationTier;
  lore: StudioVerificationTier;
}

export interface StudioDiagramNode {
  id: string;
  name: string;
  role: string;
  blurb: string;
  signedYear?: number;
  departedYear?: number;
  alumni?: boolean;
  eraSlug?: string;
}

export interface StudioDiagramEdge {
  from: string;
  to: string;
  label: string;
}

export interface StudioSong {
  id: string;
  title: string;
  artists?: string;
  year: number;
  type: string;
}

export interface StudioSlang {
  cue: PlayerTrack | null;
  id: string;
  term: string;
  phonetic: string;
  literal: string;
  meaning: string;
  songTitle: string;
  year: number;
}

export interface StudioStats {
  totalEras: number;
  totalAlbums: number;
  totalSongs: number;
  verifiedSongs: number;
  influenceNodes: number;
  influenceEdges: number;
}

export interface StudioMonographProps {
  variant?: "lab" | "home";
  eras: StudioEra[];
  albums: StudioAlbum[];
  embedMetrics: StudioEmbedMetrics;
  verificationTiers: StudioVerificationTiers;
  diagram: {
    nodes: StudioDiagramNode[];
    edges: StudioDiagramEdge[];
  };
  latestSongs: StudioSong[];
  slang: StudioSlang[];
  stats: StudioStats;
  anniversaries: Anniversary[];
  todayIso: string;
}

type AccentMode = "danfo" | "oxide";
type UnitId = "relay" | "rack" | "filter";
type TierKey = "all" | "verified" | "documented" | "lore";
type EdgeFilter = "all" | "origins" | "signings" | "peers";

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

// Sticky offsets for the era card stack (rem). Phones sit under the shorter header.
const STACK_TOP_LG = 6;
const STACK_STEP_LG = 1.25;
const STACK_TOP_SM = 5.75;
const STACK_STEP_SM = 0.6;

const UNIT_TABS: Array<{ id: UnitId; code: string; title: string; subtitle: string }> = [
  {
    id: "relay",
    code: "01",
    title: "Where the music plays from",
    subtitle: "Every song is an embed. Nothing is hosted here.",
  },
  {
    id: "rack",
    code: "02",
    title: "The six eras, by volume",
    subtitle: "How many releases and tracks each era holds",
  },
  {
    id: "filter",
    code: "03",
    title: "How sure are we?",
    subtitle: "Every song is marked verified, documented or lore",
  },
];

const TIER_RULES: Record<
  Exclude<TierKey, "all">,
  { title: string; rule: string; action: string }
> = {
  verified: {
    title: "Verified",
    rule: "Confirmed playable recording backed by a validated Spotify, YouTube, or Audiomack embed ID.",
    action: "Passes verify:spotify-ids / embed validation and renders directly in the persistent player.",
  },
  documented: {
    title: "Documented",
    rule: "Cited release or guest appearance backed by Apple Music, press, or discography records, awaiting a verified embed.",
    action: "Promotion ladder: documented → verified once an automated or manual embed ID passes identity checks.",
  },
  lore: {
    title: "Lore",
    rule: "Unverified blog mention, radio freestyle memory, or secondary index listing without a primary release page yet.",
    action: "Strict guardrail: lore → documented only (never jumps straight from lore to verified).",
  },
};

const DIAGRAM_COORDS: Record<string, { x: number; y: number; col: 1 | 2 | 3 | 4 }> = {
  "id-cabasa": { x: 118, y: 112, col: 1 },
  dagrin: { x: 118, y: 184, col: 1 },
  "yoruba-street": { x: 118, y: 256, col: 1 },
  empire: { x: 118, y: 328, col: 1 },
  eskeez: { x: 118, y: 400, col: 1 },
  olamide: { x: 356, y: 256, col: 2 },
  "lil-kesh": { x: 598, y: 112, col: 3 },
  "adekunle-gold": { x: 598, y: 184, col: 3 },
  "temmie-ovwasa": { x: 598, y: 256, col: 3 },
  fireboy: { x: 598, y: 328, col: 3 },
  asake: { x: 598, y: 400, col: 3 },
  pheelz: { x: 842, y: 112, col: 4 },
  "young-jonn": { x: 842, y: 184, col: 4 },
  wizkid: { x: 842, y: 256, col: 4 },
  phyno: { x: 842, y: 328, col: 4 },
  zlatan: { x: 842, y: 400, col: 4 },
};


function classifyEdge(edge: StudioDiagramEdge): Exclude<EdgeFilter, "all"> {
  if (
    edge.to === "olamide" ||
    edge.from === "empire" ||
    (edge.label === "signed" && edge.from === "id-cabasa")
  ) {
    return "origins";
  }
  if (edge.label === "signed" && edge.from === "olamide") {
    return "signings";
  }
  return "peers";
}


export default function StudioMonograph({
  variant = "lab",
  eras,
  albums,
  embedMetrics,
  verificationTiers,
  diagram,
  latestSongs,
  slang,
  stats,
  anniversaries,
  todayIso,
}: StudioMonographProps) {
  const isHome = variant === "home";
  const rootRef = useRef<HTMLDivElement>(null);
  const vinylRef = useRef<HTMLDivElement>(null);

  // Unified Spot Accent (Danfo Gold vs Signal Oxide)
  const [accentMode, setAccentMode] = useState<AccentMode>("danfo");

  // Act I: Hero pull-out vinyl
  const [heroEraSlug, setHeroEraSlug] = useState<string>(
    eras[eras.length - 1]?.slug ?? "legacy",
  );
  // Act II: Gatefold spine shelf
  const [activeSpineSlug, setActiveSpineSlug] = useState<string>(
    albums[albums.length - 1]?.slug ?? "time-and-space",
  );
  // Act III: Anatomy Workbench
  const [activeUnit, setActiveUnit] = useState<UnitId>("relay");
  const [exploded, setExploded] = useState(false);
  const [removedSources, setRemovedSources] = useState<ReadonlySet<SourceId>>(() => new Set());
  const [selectedRackEraSlug, setSelectedRackEraSlug] = useState<string>(
    eras[eras.length - 1]?.slug ?? "legacy",
  );
  const [selectedTier, setSelectedTier] = useState<TierKey>("verified");

  // Act IV: Stepped Arc + ScrollTrigger Monograph
  const [scrollEraOrder, setScrollEraOrder] = useState<number>(1);

  // Act V: Orthogonal Dynasty + Yoruba Type Specimen
  const [edgeFilter, setEdgeFilter] = useState<EdgeFilter>("all");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("olamide");
  const [showAllEdges, setShowAllEdges] = useState(false);
  const [slangIndex, setSlangIndex] = useState<number>(0);

  // Shelf auto-advance: wraps 16 → 01 forever. Holds while hovered, focused
  // or touched, while hidden or off-screen, and never runs under reduced motion.
  const shelfRef = useRef<HTMLDivElement>(null);
  // Set when a spine is opened by the reader, so focus follows into the opened card.
  const focusSpine = useRef(false);
  const stripRef = useRef<HTMLDivElement>(null);
  const shelfSectionRef = useRef<HTMLElement>(null);
  const [shelfPaused, setShelfPaused] = useState(false);
  const [shelfHover, setShelfHover] = useState(false);
  const [shelfFocus, setShelfFocus] = useState(false);
  const [stillMotion, setStillMotion] = useState(false);
  const touchHoldUntil = useRef(0);
  const autoScrolling = useRef(false);
  const holdShelfForTouch = () => {
    touchHoldUntil.current = Date.now() + 8000;
  };

  const countdownRaw = useSyncExternalStore(
    subscribeMinute,
    getCountdownSnapshot,
    () => "---d:--h:--m",
  );
  const [daysLeft, hoursLeft, minsLeft] = countdownRaw.split(":");

  // Contrast-safe color tokens for Danfo / Oxide modes
  const spotFill = accentMode === "danfo" ? "#E8A800" : "#D9381E";
  const spotBgClass =
    accentMode === "danfo"
      ? "bg-studio-spot text-studio-ink"
      : "bg-studio-red text-studio-paper";
  const spotBarClass =
    accentMode === "danfo" ? "bg-studio-spot" : "bg-studio-red";
  const spotBorderClass =
    accentMode === "danfo" ? "border-studio-spot" : "border-studio-red";
  const spotTextOnDarkClass =
    accentMode === "danfo" ? "text-studio-spot" : "text-[#FF6B52]";

  const heroEra =
    eras.find((e) => e.slug === heroEraSlug) ?? eras[eras.length - 1];
  const scrollEra =
    eras.find((e) => e.order === scrollEraOrder) ?? eras[0];
  const currentSlang = slang[slangIndex] ?? slang[0];
  const activeRackEra =
    eras.find((e) => e.slug === selectedRackEraSlug) ?? eras[eras.length - 1];
  const activeTierData =
    selectedTier === "all" ? null : verificationTiers[selectedTier];

  const verifiedPct = Math.round(
    (stats.verifiedSongs / Math.max(stats.totalSongs, 1)) * 100,
  );

  // Unit 01: a demonstration of the real source order in EmbedFrame
  // (Spotify → Apple Music → YouTube → Audiomack). Nothing actually plays.
  const liveSource = SOURCES.find((src) => !removedSources.has(src.id));
  const sourceCounts: Record<SourceId, number> = {
    spotify: embedMetrics.spotifyCount,
    applemusic: embedMetrics.appleMusicCount,
    youtube: embedMetrics.youtubeCount,
    audiomack: embedMetrics.audiomackCount,
  };
  const relayStatusMeta = liveSource
    ? {
        badge: `Demo · plays from ${liveSource.name}`,
        activeProvider: liveSource.name,
        output:
          liveSource.id === SOURCES[0].id
            ? `Every song tries Spotify first. ${sourceCounts.spotify} songs have a Spotify link.`
            : `With ${[...removedSources].map((id) => SOURCES.find((x) => x.id === id)?.name).join(" and ")} taken down, the player moves to the next source. ${sourceCounts[liveSource.id]} songs have a ${liveSource.name} link.`,
      }
    : {
        badge: "Demo · taken down",
        activeProvider: "No source",
        output:
          "With every source taken down, the song shows a short takedown notice instead of an empty player.",
      };
  const toggleSource = (id: SourceId) =>
    setRemovedSources((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const currentUnitMeta =
    UNIT_TABS.find((u) => u.id === activeUnit) ?? UNIT_TABS[0];

  const selectedDiagramNode =
    diagram.nodes.find((n) => n.id === selectedNodeId) ?? diagram.nodes[0];
  const connectedEdgesForSelected = diagram.edges.filter(
    (e) => e.from === selectedNodeId || e.to === selectedNodeId,
  );
  const nodeNameMap = new Map(diagram.nodes.map((n) => [n.id, n.name]));

  // Pull-out vinyl animation on Hero era switch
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
        gsap.from("[data-s27-hero]", {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        });
      });

      const plates = gsap.utils.toArray<HTMLElement>("[data-era-plate]");
      const marks = gsap.utils.toArray<HTMLElement>("[data-era-sentinel]");
      const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const stickyTop = (i: number) =>
        (window.matchMedia("(min-width: 1024px)").matches
          ? STACK_TOP_LG + i * STACK_STEP_LG
          : STACK_TOP_SM + i * STACK_STEP_SM) * rem();

      // Desktop stack: card i only dims and shrinks while card i+1 is actually
      // sliding over it — from when the next card's top reaches card i's bottom
      // to when the next card lands on its own sticky top. Scrubbed, so
      // scrolling back up unstacks it.
      // Same on phones (touch scroll drives the scrub just like a wheel).
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        plates.forEach((plate, i) => {
          const nextMark = marks[i + 1];
          if (!nextMark) return;
          gsap.fromTo(
            plate,
            { scale: 1, filter: "brightness(1)" },
            {
              scale: 0.95,
              filter: "brightness(0.72)",
              ease: "none",
              immediateRender: false,
              scrollTrigger: {
                trigger: nextMark,
                start: () => `top ${stickyTop(i) + plate.offsetHeight}px`,
                end: () => `top ${stickyTop(i + 1)}px`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        });
      });

      // Left column follows whichever card is on top of the stack.
      marks.forEach((mark, i) => {
        const order = Number(mark.dataset.eraOrder || "1");
        ScrollTrigger.create({
          trigger: mark,
          start: () => `top ${Math.max(stickyTop(i) + 80, window.innerHeight * 0.45)}px`,
          invalidateOnRefresh: true,
          onEnter: () => setScrollEraOrder(order),
          onLeaveBack: () => setScrollEraOrder(Math.max(1, order - 1)),
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // GSAP isometric anatomy transitions
  useEffect(() => {
    if (shelfPaused || shelfHover || shelfFocus || stillMotion) return;
    const section = shelfSectionRef.current;
    if (!section) return;
    let inView = false;
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
    }, { threshold: 0.35 });
    io.observe(section);
    const id = window.setInterval(() => {
      if (!inView || document.hidden || Date.now() < touchHoldUntil.current) return;
      setActiveSpineSlug((current) => {
        const idx = albums.findIndex((a) => a.slug === current);
        return albums[(idx + 1) % albums.length]?.slug ?? current;
      });
    }, 4200);
    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, [shelfPaused, shelfHover, shelfFocus, stillMotion, albums]);

  // Never auto-advance under reduced motion, and follow the setting live.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStillMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Keep the touch strip centred on the active record (scrolls the strip only,
  // never the page).
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || strip.offsetParent === null) return;
    const card = strip.querySelector<HTMLElement>(`[data-slug="${activeSpineSlug}"]`);
    if (!card) return;
    const left = card.offsetLeft - (strip.clientWidth - card.clientWidth) / 2;
    if (Math.abs(strip.scrollLeft - left) < 4) return;
    autoScrolling.current = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({ left, behavior: still ? "auto" : "smooth" });
    const t = window.setTimeout(() => {
      autoScrolling.current = false;
    }, 700);
    return () => window.clearTimeout(t);
  }, [activeSpineSlug]);

  const stripScrollTimer = useRef<number | undefined>(undefined);
  const onStripScroll = () => {
    if (autoScrolling.current) return;
    window.clearTimeout(stripScrollTimer.current);
    stripScrollTimer.current = window.setTimeout(() => {
      const strip = stripRef.current;
      if (!strip) return;
      const mid = strip.scrollLeft + strip.clientWidth / 2;
      let best: string | null = null;
      let bestDist = Infinity;
      strip.querySelectorAll<HTMLElement>("[data-slug]").forEach((el) => {
        const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - mid);
        if (d < bestDist) {
          bestDist = d;
          best = el.dataset.slug ?? null;
        }
      });
      if (best) setActiveSpineSlug(best);
    }, 120);
  };

  const slangTouchX = useRef<number | null>(null);
  const stepSlang = (delta: number) => {
    if (slang.length === 0) return;
    setSlangIndex((i) => (i + delta + slang.length) % slang.length);
  };

  return (
    <div
      ref={rootRef}
      className="min-h-screen bg-studio-ink text-studio-paper selection:bg-studio-spot selection:text-studio-ink"
    >
      {/* ------------------------------------------------------------------ */}
      {/* ARCHITECTURAL TOP RAIL + LIVE SPOT ACCENT SWITCHER                 */}
      {/* ------------------------------------------------------------------ */}
      {!isHome && (
      <div className="border-b border-studio-paper/20 bg-studio-ink px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 font-mono text-[0.7rem] uppercase tracking-[0.14em]">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/lab"
              className="inline-flex items-center gap-1.5 border border-studio-paper/30 px-2.5 py-1 text-studio-paper transition-colors hover:border-studio-spot hover:bg-studio-spot hover:text-studio-ink"
            >
              <ArrowLeft weight={OV_ICON_WEIGHT} className="h-3 w-3" />
              <span>Lab</span>
            </Link>
            <span className="text-studio-paper/80">
              PROTOTYPE 09 · STUDIO MONOGRAPH &amp; ANATOMY (07 + 08)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <nav aria-label="Prototype 09 sections" className="hidden items-center gap-3 lg:flex">
              {[
                { href: "#s27-shelf", label: "Shelf" },
                { href: "#s27-anatomy", label: "Anatomy" },
                { href: "#s27-eras", label: "Eras" },
                { href: "#s27-dynasty", label: "Dynasty" },
              ].map((nav) => (
                <a
                  key={nav.href}
                  href={nav.href}
                  className="text-studio-paper/70 transition-colors hover:text-studio-paper"
                >
                  {nav.label}
                </a>
              ))}
            </nav>

            {/* Danfo / Oxide Spot Switcher */}
            <div className="flex items-center gap-1.5" role="group" aria-label="Spot accent mode">
              <button
                type="button"
                onClick={() => setAccentMode("danfo")}
                aria-pressed={accentMode === "danfo"}
                className={`border px-2 py-1 text-[0.65rem] font-bold uppercase transition-colors ${
                  accentMode === "danfo"
                    ? "border-studio-spot bg-studio-spot text-studio-ink"
                    : "border-studio-paper/30 text-studio-paper/80 hover:border-studio-paper"
                }`}
              >
                Danfo
              </button>
              <button
                type="button"
                onClick={() => setAccentMode("oxide")}
                aria-pressed={accentMode === "oxide"}
                className={`border px-2 py-1 text-[0.65rem] font-bold uppercase transition-colors ${
                  accentMode === "oxide"
                    ? "border-studio-red bg-studio-red text-studio-paper"
                    : "border-studio-paper/30 text-studio-paper/80 hover:border-studio-paper"
                }`}
              >
                Oxide
              </button>
            </div>

            <span className={`border-l border-studio-paper/20 pl-3 ${spotTextOnDarkClass}`}>
              O2 · {daysLeft} {hoursLeft} {minsLeft}
            </span>
          </div>
        </div>
      </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* ACT I: PULL-OUT VINYL SLEEVE HERO + TELEMETRY STRIP (08 + 07)     */}
      {/* ------------------------------------------------------------------ */}
      <section className="flex min-h-[75svh] flex-col border-b border-studio-paper/20 px-4 pt-8 pb-0 sm:px-8 lg:pt-10">
        <div className="mx-auto flex w-full max-w-7xl flex-1 items-center pb-10 lg:pb-14">
          <div className="grid w-full gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div
                data-s27-hero
                className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.18em]"
              >
                <span className={`px-2 py-0.5 font-bold ${spotBgClass}`}>
                  {isHome ? "THE ARCHIVE" : "2027 FLAGSHIP STUDY"}
                </span>
                <span className="text-studio-paper/65">
                  ERA BY ERA, RECORD BY RECORD
                </span>
              </div>

              <h1
                data-s27-hero
                className="mt-5 font-display text-[clamp(4rem,13vw,10rem)] uppercase leading-[0.86] tracking-tight text-studio-paper"
              >
                OLAMIDÉ
                <span className={`mt-2 block text-[clamp(2rem,6vw,4.5rem)] leading-[0.9] ${spotTextOnDarkClass}`}>
                  Bariga to the Empire
                </span>
              </h1>

              <p
                data-s27-hero
                className={`mt-5 max-w-xl border-l-2 pl-4 text-base leading-relaxed text-studio-paper/80 sm:text-lg ${spotBorderClass}`}
              >
                How Olamide Adedeji took Yoruba street rap from Coded Tunes sessions in
                Bariga to {stats.totalAlbums} releases, the YBNL dynasty, and headline
                arenas worldwide.
              </p>

              <div data-s27-hero className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/eras"
                  className={`inline-flex min-h-11 items-center gap-2 border-2 border-studio-ink px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider shadow-[4px_4px_0_#F3EFE7] transition-transform hover:-translate-y-0.5 active:translate-y-0 ${spotBgClass}`}
                >
                  <span>Read the {stats.totalEras} eras</span>
                  <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/albums"
                  className="inline-flex min-h-11 items-center gap-2 border border-studio-paper/40 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-studio-paper transition-colors hover:border-studio-paper hover:bg-studio-paper hover:text-studio-ink"
                >
                  <span>Browse {stats.totalAlbums} releases</span>
                  <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* 6-Era Pressing Selector Rail */}
              <div data-s27-hero className="mt-8">
                <div className="mb-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-studio-paper/55">
                  Pick an era
                </div>
                <div
                  className="grid grid-cols-3 border-t border-l border-studio-paper/25 sm:grid-cols-6"
                  role="group"
                  aria-label="Pick an era"
                >
                  {eras.map((era) => {
                    const active = era.slug === heroEraSlug;
                    return (
                      <button
                        key={era.slug}
                        type="button"
                        onClick={() => setHeroEraSlug(era.slug)}
                        aria-pressed={active}
                        className={`min-h-11 border-r border-b border-studio-paper/25 px-3 py-3 text-left font-mono transition-colors ${
                          active
                            ? spotBgClass
                            : "bg-studio-ink text-studio-paper hover:bg-studio-paper/10"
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
            </div>

            {/* Right Interactive Pull-Out Vinyl Sleeve */}
            <div data-s27-hero className="lg:col-span-5">
              {heroEra && (
                <div className="border border-studio-paper/25 bg-[#161412] p-5 sm:p-6">
                  <div className="relative mx-auto flex max-w-[350px] items-center">
                    <div className="relative z-10 aspect-square w-[70%] shrink-0 overflow-hidden border border-studio-paper/30 bg-studio-ink">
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

                    <div
                      ref={vinylRef}
                      aria-hidden="true"
                      className="relative -ml-[28%] aspect-square w-[58%] shrink-0"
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
                        <circle cx="100" cy="100" r="30" fill={spotFill} />
                        <circle cx="100" cy="100" r="6" fill="#0E0D0C" />
                      </svg>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-studio-paper/20 pt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className={`font-mono text-[0.65rem] uppercase tracking-widest ${spotTextOnDarkClass}`}>
                          ERA 0{heroEra.order} · {heroEra.title}
                        </span>
                        <h2 className="mt-1 font-display text-2xl uppercase leading-none text-studio-paper">
                          {heroEra.flagshipAlbumTitle} ({heroEra.flagshipYear})
                        </h2>
                      </div>
                      <Link
                        href={`/albums/${heroEra.flagshipAlbumSlug}`}
                        className="inline-flex shrink-0 items-center gap-1 border border-studio-paper/30 px-2.5 py-1 font-mono text-[0.68rem] uppercase text-studio-paper transition-colors hover:border-studio-paper hover:bg-studio-paper hover:text-studio-ink"
                      >
                        <span>Sleeve</span>
                        <ArrowUpRight weight={OV_ICON_WEIGHT} className="h-3 w-3" />
                      </Link>
                    </div>
                    <p className="mt-2 font-mono text-[0.7rem] text-studio-paper/65">
                      {heroEra.albumsCount} releases · {heroEra.trackCount} album tracks ·{" "}
                      {heroEra.momentsCount} documented beats
                    </p>
                    <PlayButton cue={heroEra.cue} tone="dark" className="mt-4" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hairline 4-Column Archive Telemetry Strip (from Prototype 07) */}
        <dl className="mx-auto grid w-full max-w-7xl grid-cols-2 border-t border-studio-paper/20 sm:grid-cols-4">
          {[
            { label: "Eras", value: String(stats.totalEras).padStart(2, "0") },
            {
              label: "Discography",
              value: `${stats.totalAlbums} releases · ${embedMetrics.albumTrackCount} tracks`,
            },
            {
              label: "Songs",
              value: `${stats.totalSongs} (${stats.verifiedSongs} verified)`,
            },
            {
              label: "Connections",
              value: `${stats.influenceNodes} artists · ${stats.influenceEdges} links`,
            },
          ].map((metric, idx) => (
            <div
              key={metric.label}
              className={`border-studio-paper/20 px-4 py-4 sm:px-5 ${idx % 2 ? "border-l" : ""} ${idx >= 2 ? "border-t sm:border-t-0" : ""} ${idx === 2 ? "sm:border-l" : ""}`}
            >
              <dt className="font-mono text-[0.62rem] uppercase tracking-widest text-studio-paper/55">
                {metric.label}
              </dt>
              <dd className="mt-1 font-display text-lg uppercase tracking-wide text-studio-paper sm:text-xl">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* ACT II: INTERACTIVE 16-RECORD GATEFOLD SPINE SHELF (from 08)       */}
      {/* ------------------------------------------------------------------ */}
      <section
        ref={shelfSectionRef}
        id="s27-shelf"
        className="bg-studio-paper px-4 py-16 text-studio-ink sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-studio-ink pb-5">
            <div>
              <span className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-studio-ink/70">
                DISCOGRAPHY · {albums.length} RELEASES
              </span>
              <h2 className="mt-1 font-display text-4xl uppercase leading-none sm:text-6xl">
                The Shelf
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <p className="hidden font-mono text-xs uppercase tracking-wider text-studio-ink/70 sm:block">
                {shelfPaused ? "Paused" : "Turning every few seconds"}
              </p>
              <button
                type="button"
                onClick={() => setShelfPaused((v) => !v)}
                aria-pressed={shelfPaused}
                className="inline-flex min-h-11 items-center gap-2 border-2 border-studio-ink bg-white px-3 py-1.5 font-mono text-xs font-bold uppercase shadow-[3px_3px_0_#0E0D0C] transition-transform active:translate-x-[1px] active:translate-y-[1px]"
              >
                {shelfPaused ? (
                  <Play weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                ) : (
                  <Pause weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                )}
                <span>{shelfPaused ? "Play shelf" : "Pause shelf"}</span>
              </button>
            </div>
          </div>

          {/* Desktop Horizontal Spines */}
          <div
            ref={shelfRef}
            data-tour="discography-shelf"
            onMouseEnter={() => setShelfHover(true)}
            onMouseLeave={() => setShelfHover(false)}
            onFocus={() => setShelfFocus(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setShelfFocus(false);
            }}
            className="mt-8 hidden h-[420px] border-t border-b border-l border-studio-ink lg:flex"
          >
            {albums.map((album) => {
              const isOpen = album.slug === activeSpineSlug;
              if (isOpen) {
                return (
                  <div
                    key={album.slug}
                    className="ov-shelf-open flex flex-[6] flex-col justify-between border-r border-studio-ink bg-studio-ink p-6 text-studio-paper"
                  >
                    <div className={`flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-widest ${spotTextOnDarkClass}`}>
                      <span>{album.catalogCode}</span>
                      <span>
                        {album.year} · {album.type}
                      </span>
                    </div>

                    <div className="my-auto grid grid-cols-12 items-center gap-6 py-4">
                      <div className="relative col-span-6 aspect-square overflow-hidden border border-studio-paper/25">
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
                        <h3 className="font-display text-4xl uppercase leading-[0.92] text-studio-paper">
                          {album.title}
                        </h3>
                        <p className="font-mono text-xs uppercase text-studio-paper/70">
                          Era: {album.era.replace(/-/g, " ")}
                        </p>
                        <p className="font-mono text-xs uppercase text-studio-paper/70">
                          {album.trackCount} Numbered Tracks
                        </p>
                        <Link
                          href={`/albums/${album.slug}`}
                          ref={(el) => {
                            if (el && focusSpine.current) {
                              focusSpine.current = false;
                              el.focus();
                            }
                          }}
                          className={`mt-2 inline-flex items-center gap-1.5 border border-transparent px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors hover:bg-studio-paper hover:text-studio-ink ${spotBgClass}`}
                        >
                          <span>See album</span>
                          <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                        </Link>
                        <div>
                          <PlayButton cue={album.cue} tone="dark" onPlay={() => setShelfPaused(true)} />
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-studio-paper/15 pt-3 font-mono text-[0.65rem] uppercase tracking-widest text-studio-paper/55">
                      OlamideVerse Discography · Embeds Only
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={album.slug}
                  type="button"
                  onClick={() => {
                    focusSpine.current = true;
                    setActiveSpineSlug(album.slug);
                  }}
                  aria-label={`Open ${album.title} (${album.year}) `}
                  className="flex flex-[0.75] flex-col items-center justify-between border-r border-studio-ink bg-studio-paper py-4 text-studio-ink transition-colors hover:bg-studio-spot"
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

          {/* Mobile & tablet: swipeable cover strip (touch). Swiping pauses the
              auto-advance for a few seconds; the strip only scrolls itself. */}
          <div className="mt-6 lg:hidden">
            <div
              ref={stripRef}
              onTouchStart={holdShelfForTouch}
              onPointerDown={holdShelfForTouch}
              onScroll={onStripScroll}
              onFocus={() => setShelfFocus(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setShelfFocus(false);
              }}
              className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-4 pb-4 [scrollbar-width:none] sm:-mx-8 sm:px-8 [&::-webkit-scrollbar]:hidden"
              aria-label="Discography, swipe to browse"
            >
              {albums.map((album) => {
                const isOpen = album.slug === activeSpineSlug;
                return (
                  <article
                    key={album.slug}
                    data-slug={album.slug}
                    className={`w-[72%] shrink-0 snap-center border-2 border-studio-ink bg-white transition-shadow sm:w-[44%] ${
                      isOpen ? "shadow-[5px_5px_0_#0E0D0C]" : ""
                    }`}
                  >
                    <div className="relative aspect-square border-b-2 border-studio-ink bg-studio-ink">
                      {album.cover && (
                        <Image
                          src={album.cover}
                          alt={`${album.title} cover art`}
                          fill
                          sizes="(min-width: 640px) 44vw, 72vw"
                          className="object-cover"
                        />
                      )}
                      <span className={`absolute top-2 left-2 px-1.5 py-0.5 font-mono text-[0.62rem] font-bold ${spotBgClass}`}>
                        {album.catalogCode}
                      </span>
                    </div>
                    <div className="space-y-1 p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="truncate font-display text-xl uppercase leading-tight">
                          {album.title}
                        </h3>
                        <span className="shrink-0 font-mono text-xs">{album.year}</span>
                      </div>
                      <p className="font-mono text-[0.65rem] uppercase text-studio-ink/65">
                        {album.type} · {album.trackCount} tracks
                      </p>
                      <Link
                        href={`/albums/${album.slug}`}
                        className={`mt-2 inline-flex min-h-11 w-full items-center justify-center gap-1.5 border-2 border-studio-ink px-3 font-mono text-xs font-bold uppercase ${spotBgClass}`}
                      >
                        <span>See album</span>
                        <ArrowRight weight={OV_ICON_WEIGHT} className="h-3 w-3" />
                      </Link>
                      <PlayButton
                        cue={album.cue}
                        tone="light"
                        onPlay={() => setShelfPaused(true)}
                        className="mt-2 w-full justify-center"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="mt-1 flex justify-center gap-1" aria-hidden="true">
              {albums.map((album) => (
                <span
                  key={album.slug}
                  className={`h-1.5 transition-all ${album.slug === activeSpineSlug ? `w-5 ${spotBarClass}` : "w-1.5 bg-studio-ink/25"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <OnThisDay anniversaries={anniversaries} todayIso={todayIso} />

      {/* ------------------------------------------------------------------ */}
      {/* ACT III: TRUTH-FIRST ISOMETRIC ANATOMY LAB (from 07)               */}
      {/* ------------------------------------------------------------------ */}
      <section
        id="s27-anatomy"
        data-tour="turntable-anatomy"
        className="border-y border-studio-paper/20 bg-studio-ink px-4 py-16 sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className={`inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.2em] ${spotTextOnDarkClass}`}>
                <Cpu weight={OV_ICON_WEIGHT} className="h-4 w-4" />
                <span>{isHome ? "HOW THE ARCHIVE WORKS" : "HOW THE ARCHIVE WORKS"}</span>
              </span>
              <h2 className="mt-2 font-display text-4xl uppercase leading-none text-studio-paper sm:text-5xl">
                {currentUnitMeta.title}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Isometric system models">
              {UNIT_TABS.map((tab) => {
                const selected = activeUnit === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveUnit(tab.id)}
                    className={`min-h-10 border px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
                      selected
                        ? `${spotBgClass} border-transparent`
                        : "border-studio-paper/30 bg-transparent text-studio-paper hover:border-studio-paper"
                    }`}
                  >
                    {tab.code}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid border border-studio-ink bg-white text-studio-ink lg:grid-cols-12">
            {/* Left SVG Instrument Stage */}
            <div
              className="flex flex-col justify-between border-b border-studio-ink bg-white p-5 lg:col-span-7 lg:border-r lg:border-b-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-studio-ink/15 pb-3">
                <span className="font-mono text-[0.68rem] uppercase tracking-wider text-studio-muted">
                  {currentUnitMeta.subtitle}
                </span>
                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  aria-pressed={exploded}
                  className={`inline-flex min-h-10 items-center gap-1.5 border border-studio-ink px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider ${
                    exploded ? "bg-studio-ink text-studio-paper" : "bg-studio-paper text-studio-ink"
                  }`}
                >
                  <ArrowsOutSimple weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                  <span>{exploded ? "Close up" : "Pull apart"}</span>
                </button>
              </div>

              <div
                className="my-4 w-full"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(14,13,12,0.13) 1px, transparent 1px)",
                  backgroundSize: "16px 16px",
                }}
              >
                {activeUnit === "relay" && (
                  <SourceRackFigure
                    removed={removedSources}
                    apart={exploded}
                    label={`Demonstration: a rack of four music sources in priority order. ${relayStatusMeta.badge.toLowerCase()}.`}
                  />
                )}
                {activeUnit === "rack" && (
                  <EraRackFigure
                    eras={eras}
                    selected={selectedRackEraSlug}
                    apart={exploded}
                    label={`Six era cartridges, each as tall as its track count. ${activeRackEra?.title ?? ""} is lifted.`}
                  />
                )}
                {activeUnit === "filter" && (
                  <TallyFigure
                    pct={{
                      verified: verificationTiers.verified.pct,
                      documented: verificationTiers.documented.pct,
                      lore: verificationTiers.lore.pct,
                    }}
                    selected={selectedTier}
                    apart={exploded}
                    label={`Three stacks of chips: ${verificationTiers.verified.pct}% verified, ${verificationTiers.documented.pct}% documented, ${verificationTiers.lore.pct}% lore.`}
                  />
                )}
              </div>

              {/* Unit Controls */}
              {activeUnit === "relay" && (
                <div className="border-t border-studio-ink/15 pt-4">
                  <p className="mb-2 font-mono text-[0.65rem] uppercase tracking-wider text-studio-muted">
                    Demo only · tap a source to take it down
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                    {SOURCES.map((src) => {
                      const down = removedSources.has(src.id);
                      return (
                        <button
                          key={src.id}
                          type="button"
                          onClick={() => toggleSource(src.id)}
                          aria-pressed={down}
                          className={`inline-flex min-h-11 items-center justify-center gap-1.5 border border-studio-ink px-3 py-1.5 font-mono text-xs font-bold uppercase ${
                            down ? "bg-studio-ink text-studio-paper line-through" : "bg-studio-paper text-studio-ink"
                          }`}
                        >
                          {down && <ShieldWarning weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />}
                          <span>{src.name}</span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setRemovedSources(new Set())}
                      disabled={removedSources.size === 0}
                      className="col-span-2 min-h-11 border border-dashed border-studio-ink/50 px-3 py-1.5 font-mono text-xs font-bold uppercase text-studio-ink disabled:opacity-40"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}

              {activeUnit === "rack" && (
                <div className="flex flex-wrap gap-1.5 border-t border-studio-ink/15 pt-4">
                  {eras.map((era) => {
                    const isSelected = era.slug === selectedRackEraSlug;
                    return (
                      <button
                        key={era.slug}
                        type="button"
                        onClick={() => setSelectedRackEraSlug(era.slug)}
                        aria-pressed={isSelected}
                        className={`min-h-10 border border-studio-ink px-2.5 py-1 font-mono text-xs font-bold uppercase ${
                          isSelected ? spotBgClass : "bg-studio-paper text-studio-ink"
                        }`}
                      >
                        0{era.order} · {era.title}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeUnit === "filter" && (
                <div className="flex flex-wrap gap-2 border-t border-studio-ink/15 pt-4">
                  {(["all", "verified", "documented", "lore"] as const).map((tier) => {
                    const isSelected = selectedTier === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setSelectedTier(tier)}
                        aria-pressed={isSelected}
                        className={`min-h-10 border border-studio-ink px-3 py-1.5 font-mono text-xs font-bold uppercase ${
                          isSelected ? spotBgClass : "bg-studio-paper text-studio-ink"
                        }`}
                      >
                        {tier === "all" ? "All Tiers" : tier}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Live Readout */}
            <div className="flex flex-col justify-between bg-studio-paper p-6 lg:col-span-5">
              {activeUnit === "relay" && (
                <div aria-live="polite" className="space-y-4">
                  <div className="flex items-center justify-between border-b border-studio-ink/20 pb-3">
                    <span className={`px-2 py-0.5 font-mono text-xs font-bold uppercase ${spotBgClass}`}>
                      {relayStatusMeta.badge}
                    </span>
                    <span className="font-mono text-xs uppercase text-studio-muted">
                      Embeds only
                    </span>
                  </div>
                  <h3 className="font-display text-2xl uppercase text-studio-ink">
                    In this demo: {relayStatusMeta.activeProvider}
                  </h3>
                  <p className="text-sm leading-relaxed text-studio-ink">
                    {relayStatusMeta.output}
                  </p>
                  <dl className="grid grid-cols-2 gap-2 border-t border-studio-ink/20 pt-4 font-mono text-xs">
                    <div className="border border-studio-ink/25 bg-white p-3">
                      <dt className="text-[0.65rem] uppercase text-studio-muted">Playable songs</dt>
                      <dd className="mt-1 font-bold text-studio-ink">
                        {embedMetrics.playableCount} / {embedMetrics.totalSongs}
                      </dd>
                    </div>
                    <div className="border border-studio-ink/25 bg-white p-3">
                      <dt className="text-[0.65rem] uppercase text-studio-muted">Has a backup</dt>
                      <dd className="mt-1 font-bold text-studio-ink">
                        {embedMetrics.multiProviderCount} songs
                      </dd>
                    </div>
                    <div className="border border-studio-ink/25 bg-white p-3">
                      <dt className="text-[0.65rem] uppercase text-studio-muted">SP / AM / YT / AK</dt>
                      <dd className="mt-1 font-bold text-studio-ink">
                        {embedMetrics.spotifyCount} / {embedMetrics.appleMusicCount} / {embedMetrics.youtubeCount} / {embedMetrics.audiomackCount}
                      </dd>
                    </div>
                    <div className="border border-studio-ink/25 bg-white p-3">
                      <dt className="text-[0.65rem] uppercase text-studio-muted">Audio stored here</dt>
                      <dd className="mt-1 font-bold text-studio-ink">None, embeds only</dd>
                    </div>
                  </dl>
                  <div className="pt-2">
                    <Link
                      href="/songs"
                      className="inline-flex items-center gap-1.5 border border-studio-ink bg-studio-ink px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-studio-paper hover:bg-white hover:text-studio-ink"
                    >
                      <span>Go to songs</span>
                      <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}

              {activeUnit === "rack" && activeRackEra && (
                <div aria-live="polite" className="space-y-4">
                  <div className="flex items-center justify-between border-b border-studio-ink/20 pb-3">
                    <span className={`px-2 py-0.5 font-mono text-xs font-bold uppercase ${spotBgClass}`}>
                      CARTRIDGE 0{activeRackEra.order}
                    </span>
                    <span className="font-mono text-xs uppercase text-studio-muted">
                      {activeRackEra.years}
                    </span>
                  </div>
                  <h3 className="font-display text-3xl uppercase text-studio-ink">
                    {activeRackEra.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-studio-ink">
                    {activeRackEra.thesis}
                  </p>
                  <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                    <div className="border border-studio-ink/25 bg-white p-2.5">
                      <div className="text-[0.62rem] uppercase text-studio-muted">Releases</div>
                      <div className="mt-1 font-bold">{activeRackEra.albumsCount}</div>
                    </div>
                    <div className="border border-studio-ink/25 bg-white p-2.5">
                      <div className="text-[0.62rem] uppercase text-studio-muted">Album Tracks</div>
                      <div className="mt-1 font-bold">{activeRackEra.trackCount}</div>
                    </div>
                    <div className="border border-studio-ink/25 bg-white p-2.5">
                      <div className="text-[0.62rem] uppercase text-studio-muted">Beats</div>
                      <div className="mt-1 font-bold">{activeRackEra.momentsCount}</div>
                    </div>
                  </div>
                  <div className="border-t border-studio-ink/20 pt-3">
                    <div className="font-mono text-[0.65rem] uppercase tracking-wider text-studio-muted">
                      Releases inside Cartridge 0{activeRackEra.order}
                    </div>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {activeRackEra.albumTitles.map((title) => (
                        <li
                          key={title}
                          className="border border-studio-ink/30 bg-white px-2 py-1 font-mono text-[0.7rem] text-studio-ink"
                        >
                          {title}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2">
                    <Link
                      href={`/eras/${activeRackEra.slug}`}
                      className="inline-flex items-center gap-1.5 border border-studio-ink bg-studio-ink px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-studio-paper hover:bg-white hover:text-studio-ink"
                    >
                      <span>Open {activeRackEra.title}</span>
                      <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}

              {activeUnit === "filter" && (
                <div aria-live="polite" className="space-y-4">
                  <div className="flex items-center justify-between border-b border-studio-ink/20 pb-3">
                    <span className={`px-2 py-0.5 font-mono text-xs font-bold uppercase ${spotBgClass}`}>
                      {selectedTier === "all"
                        ? "ALL"
                        : TIER_RULES[selectedTier].title}
                    </span>
                    <span className="font-mono text-xs uppercase text-studio-muted">
                      {activeTierData
                        ? `${activeTierData.count} cuts (${activeTierData.pct}%)`
                        : `${embedMetrics.totalSongs} total cuts`}
                    </span>
                  </div>

                  {selectedTier === "all" ? (
                    <div className="space-y-2">
                      {(["verified", "documented", "lore"] as const).map((tierKey) => (
                        <div key={tierKey} className="border border-studio-ink/25 bg-white p-3">
                          <div className="flex items-center justify-between font-mono text-xs font-bold uppercase">
                            <span>{TIER_RULES[tierKey].title}</span>
                            <span>
                              {verificationTiers[tierKey].count} ({verificationTiers[tierKey].pct}%)
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-studio-muted">
                            {TIER_RULES[tierKey].rule}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <>
                      <p className="text-sm leading-relaxed text-studio-ink">
                        {TIER_RULES[selectedTier].rule}
                      </p>
                      <p className="border-l-4 border-studio-ink pl-3 font-mono text-xs text-studio-muted">
                        {TIER_RULES[selectedTier].action}
                      </p>
                      <div className="border-t border-studio-ink/20 pt-3">
                        <div className="font-mono text-[0.65rem] uppercase tracking-wider text-studio-muted">
                          Real Catalogue Samples ({selectedTier})
                        </div>
                        <ul className="mt-2 space-y-1.5">
                          {activeTierData?.samples.map((song) => (
                            <li
                              key={song.id}
                              className="flex items-center justify-between border border-studio-ink/25 bg-white px-3 py-2 text-xs"
                            >
                              <span className="font-bold text-studio-ink">
                                {song.title}
                                {song.artists ? ` · ${song.artists}` : ""}
                              </span>
                              <span className="font-mono text-[0.68rem] text-studio-muted">
                                {song.year} · {song.type}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}

                  <div className="pt-2">
                    <Link
                      href="/songs"
                      className="inline-flex items-center gap-1.5 border border-studio-ink bg-studio-ink px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-studio-paper hover:bg-white hover:text-studio-ink"
                    >
                      <span>Explore All {embedMetrics.totalSongs} Songs</span>
                      <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* ACT IV: STEPPED ARC + SCROLL-SYNCED 6-ERA MONOGRAPH (07 + 08)      */}
      {/* ------------------------------------------------------------------ */}
      <section id="s27-eras" data-tour="six-eras" className="bg-studio-paper px-4 py-14 text-studio-ink sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="border-b border-studio-ink pb-4">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-studio-ink/70">
              THE ERAS
            </span>
            <h2 className="mt-1 font-display text-3xl uppercase leading-none sm:text-5xl">
              Sixteen Years in Six Steps
            </h2>
          </div>

          {/* Rising ladder on desktop; a swipeable row on touch screens. */}
          <div className="-mx-4 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-6 lg:items-end lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
            {eras.map((era, idx) => {
              const active = era.order === scrollEraOrder;
              const rise = ["lg:min-h-[170px]", "lg:min-h-[192px]", "lg:min-h-[214px]", "lg:min-h-[236px]", "lg:min-h-[258px]", "lg:min-h-[280px]"];
              const maxTracks = Math.max(1, ...eras.map((e) => e.trackCount));
              return (
                <a
                  key={era.slug}
                  href={`#s27-era-${era.slug}`}
                  aria-current={active ? "step" : undefined}
                  className={`group flex min-h-[176px] w-[62%] shrink-0 snap-start flex-col justify-between border-2 border-studio-ink transition-[transform,box-shadow,background-color] duration-300 sm:w-[38%] lg:w-auto ${rise[idx] ?? ""} ${
                    active
                      ? "-translate-y-1 bg-studio-ink text-studio-paper shadow-[6px_6px_0_#E8A800]"
                      : "bg-white text-studio-ink hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#0E0D0C] focus-visible:shadow-[4px_4px_0_#0E0D0C]"
                  }`}
                >
                  <div>
                    <div className={`h-2 w-full ${active ? spotBarClass : "bg-studio-ink/15"}`} />
                    <div className="flex items-center justify-between px-3 pt-2.5 font-mono text-[0.65rem] opacity-75">
                      <span>0{era.order}</span>
                      <span>{era.albumsCount} rel · {era.trackCount} trk</span>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="font-mono text-[0.62rem] uppercase opacity-75">{era.years}</div>
                    <div className="mt-1 font-display text-xl uppercase leading-tight">{era.title}</div>
                    <div className={`mt-3 h-1.5 w-full ${active ? "bg-studio-paper/20" : "bg-studio-ink/10"}`} aria-hidden="true">
                      <div
                        className={`h-full ${active ? spotBarClass : "bg-studio-ink/60"}`}
                        style={{ width: `${Math.max(6, Math.round((era.trackCount / maxTracks) * 100))}%` }}
                      />
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-studio-paper/20 bg-studio-ink px-4 py-16 text-studio-paper sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-24">
                <span className={`font-mono text-[0.7rem] uppercase tracking-[0.2em] ${spotTextOnDarkClass}`}>
                  ERA BY ERA
                </span>
                <div className="mt-3 flex items-baseline gap-4">
                  <span className="font-display text-7xl leading-none text-studio-paper sm:text-8xl">
                    0{scrollEra?.order ?? 1}
                  </span>
                  <span className="font-mono text-xs uppercase text-studio-paper/55">
                    / 0{eras.length} · {scrollEra?.years}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-4xl uppercase leading-none text-studio-paper">
                  {scrollEra?.title}
                </h3>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-studio-paper/75">
                  {scrollEra?.thesis}
                </p>

                <div className="mt-6 flex flex-wrap gap-1.5">
                  {eras.map((era) => {
                    const active = era.order === scrollEraOrder;
                    return (
                      <a
                        key={era.slug}
                        href={`#s27-era-${era.slug}`}
                        className={`border px-2.5 py-1 font-mono text-[0.68rem] uppercase transition-colors ${
                          active
                            ? `${spotBgClass} border-transparent font-bold`
                            : "border-studio-paper/25 text-studio-paper/75 hover:border-studio-paper"
                        }`}
                      >
                        0{era.order} · {era.title}
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* All sizes: cards are sticky with a small offset each, so they pile
                up as you scroll and come apart as you scroll back (pin-scroll). */}
            <div className="pb-[16vh] lg:col-span-7 lg:pb-[12vh]">
              {eras.map((era, idx) => (
                <Fragment key={era.slug}>
                {/* Static marker where the card sits in flow. Scroll triggers
                    measure this, never the sticky card, so positions stay true. */}
                <div
                  aria-hidden="true"
                  id={`s27-era-${era.slug}`}
                  data-era-sentinel
                  data-era-order={era.order}
                  style={
                    {
                      "--stack-top": `${STACK_TOP_LG + idx * STACK_STEP_LG}rem`,
                      "--stack-top-m": `${STACK_TOP_SM + idx * STACK_STEP_SM}rem`,
                    } as React.CSSProperties
                  }
                  className={`scroll-mt-(--stack-top-m) lg:scroll-mt-(--stack-top) ${idx ? "mt-6 lg:mt-10" : ""}`}
                />
                <article
                  data-era-plate
                  data-era-order={era.order}
                  style={
                    {
                      "--stack-top": `${STACK_TOP_LG + idx * STACK_STEP_LG}rem`,
                      "--stack-top-m": `${STACK_TOP_SM + idx * STACK_STEP_SM}rem`,
                    } as React.CSSProperties
                  }
                  className="sticky top-[var(--stack-top-m)] origin-top border-2 border-studio-paper/25 bg-[#151311] p-4 shadow-[0_-10px_30px_rgba(0,0,0,0.45)] sm:p-8 lg:top-[var(--stack-top)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-studio-paper/15 pb-3 font-mono text-[0.68rem] uppercase tracking-widest">
                    <span className={spotTextOnDarkClass}>
                      CHAPTER 0{era.order} · {era.years}
                    </span>
                    <span className="text-studio-paper/60">
                      {era.albumsCount} releases · {era.trackCount} tracks
                    </span>
                  </div>

                  {/* Phones: cover beside the text and a clamped blurb, so each card
                      stays shorter than the screen and can stack like desktop. */}
                  <div className="mt-4 grid grid-cols-12 items-start gap-4 sm:mt-5 sm:gap-5">
                    {era.flagshipCover && (
                      <div className="relative col-span-4 aspect-square overflow-hidden border border-studio-paper/20">
                        <Image
                          src={era.flagshipCover}
                          alt={`${era.flagshipAlbumTitle} cover art`}
                          fill
                          sizes="(min-width: 640px) 18vw, 30vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className={era.flagshipCover ? "col-span-8" : "col-span-12"}>
                      <h4 className="font-display text-2xl uppercase leading-none text-studio-paper sm:text-3xl">
                        {era.title}
                      </h4>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-studio-paper/80 sm:mt-3 sm:line-clamp-none">
                        {era.firstMomentBody}
                      </p>
                      <blockquote className={`mt-4 hidden border-l-2 sm:block pl-3 text-xs italic text-studio-paper/65 ${spotBorderClass}`}>
                        &ldquo;{era.pullQuote}&rdquo;
                      </blockquote>
                      {era.albumTitles.length > 0 && (
                        <ul className="mt-4 hidden flex-wrap gap-1.5 sm:flex" aria-label={`Releases in ${era.title}`}>
                          {era.albumTitles.map((t) => (
                            <li key={t} className="border border-studio-paper/25 px-2 py-0.5 font-mono text-[0.62rem] uppercase text-studio-paper/80">
                              {t}
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2 sm:mt-5">
                        <PlayButton cue={era.cue} tone="dark" />
                        <Link
                          href={`/eras/${era.slug}`}
                          className="inline-flex min-h-11 items-center gap-1.5 border border-studio-paper/35 px-3.5 py-1.5 font-mono text-[0.7rem] font-bold uppercase tracking-wider text-studio-paper transition-colors hover:border-studio-paper hover:bg-studio-paper hover:text-studio-ink"
                        >
                          <span>Read {era.title}</span>
                          <ArrowRight weight={OV_ICON_WEIGHT} className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* ACT V: ORTHOGONAL DYNASTY SCHEMATIC + SOUND/LINGO BROADSHEET       */}
      {/* ------------------------------------------------------------------ */}
      <section
        id="s27-dynasty"
        className="bg-studio-paper px-4 py-16 text-studio-ink sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl space-y-16">
          {/* Part A: Orthogonal Dynasty Schematic (from 07) */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-studio-ink pb-5">
              <div>
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-studio-ink/70">
                  THE YBNL FAMILY TREE
                </span>
                <h2 className="mt-1 font-display text-4xl uppercase leading-none sm:text-5xl">
                  Who Came Through YBNL
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter diagram edges">
                {(
                  [
                    { id: "all", label: `All (${diagram.edges.length})` },
                    { id: "origins", label: "Origins & Empire" },
                    { id: "signings", label: "YBNL Signings" },
                    { id: "peers", label: "Producers & Peers" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setEdgeFilter(f.id)}
                    aria-pressed={edgeFilter === f.id}
                    className={`min-h-11 border border-studio-ink px-2.5 py-1 font-mono text-[0.7rem] font-bold uppercase ${
                      edgeFilter === f.id
                        ? "bg-studio-ink text-studio-paper"
                        : "bg-white text-studio-ink hover:bg-[#E9E2D3]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Compact tree: four short columns of name chips. The full graph
                lives on /influence and /impact. */}
            <div className="mt-6 grid grid-cols-2 border-t-2 border-l-2 border-studio-ink bg-white md:grid-cols-4">
              {([
                [1, "Roots"],
                [2, "Olamide"],
                [3, "YBNL roster"],
                [4, "Peers & producers"],
              ] as const).map(([col, heading]) => {
                const inFilter = new Set(
                  diagram.edges
                    .filter((e) => edgeFilter === "all" || classifyEdge(e) === edgeFilter)
                    .flatMap((e) => [e.from, e.to]),
                );
                const nodes = diagram.nodes
                  .filter((n) => DIAGRAM_COORDS[n.id]?.col === col)
                  .sort((x, y) => (DIAGRAM_COORDS[x.id]?.y ?? 0) - (DIAGRAM_COORDS[y.id]?.y ?? 0));
                return (
                  <div key={col} className="border-r-2 border-b-2 border-studio-ink p-3">
                    <div className="mb-2 flex items-center justify-between font-mono text-[0.62rem] font-bold uppercase tracking-widest text-studio-muted">
                      <span>0{col} · {heading}</span>
                      <span>{nodes.length}</span>
                    </div>
                    <ul className="space-y-1.5">
                      {nodes.map((node) => {
                        const isSelected = node.id === selectedNodeId;
                        const dim = !inFilter.has(node.id);
                        return (
                          <li key={node.id}>
                            <button
                              type="button"
                              onClick={() => setSelectedNodeId(node.id)}
                              aria-pressed={isSelected}
                              className={`flex min-h-11 w-full items-center justify-between gap-2 border px-2.5 py-1.5 text-left transition-[opacity,background-color,box-shadow] ${
                                isSelected
                                  ? `${spotBgClass} border-studio-ink shadow-[3px_3px_0_#0E0D0C]`
                                  : "border-studio-ink/30 bg-studio-paper text-studio-ink hover:border-studio-ink"
                              } ${dim && !isSelected ? "opacity-35" : ""}`}
                            >
                              <span className="truncate text-xs font-bold">{node.name}</span>
                              <span className="shrink-0 font-mono text-[0.6rem] uppercase opacity-70">
                                {node.signedYear ?? node.role}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
            {selectedDiagramNode && (
              <div
                aria-live="polite"
                className="mt-4 grid gap-4 border border-studio-ink bg-white p-5 lg:grid-cols-12"
              >
                <div className="lg:col-span-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 font-mono text-[0.68rem] font-bold uppercase ${spotBgClass}`}>
                      {selectedDiagramNode.role}
                    </span>
                    {selectedDiagramNode.signedYear && (
                      <span className="border border-studio-ink/30 bg-studio-paper px-2 py-0.5 font-mono text-[0.68rem] uppercase text-studio-ink">
                        YBNL {selectedDiagramNode.signedYear}
                        {selectedDiagramNode.departedYear
                          ? `–${selectedDiagramNode.departedYear}`
                          : selectedDiagramNode.alumni
                            ? " (Alumni)"
                            : "–present"}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-2xl uppercase text-studio-ink">
                    {selectedDiagramNode.name}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-studio-ink">
                    {selectedDiagramNode.blurb}
                  </p>
                </div>

                <div className="border-t border-studio-ink/20 pt-4 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                  <div className="font-mono text-[0.68rem] font-bold uppercase tracking-widest text-studio-muted">
                    Connections ({connectedEdgesForSelected.length})
                  </div>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {connectedEdgesForSelected.map((edge, i) => (
                      <li
                        key={`${edge.from}-${edge.to}-${edge.label}`}
                        className={`${i >= 6 && !showAllEdges ? "hidden lg:block" : ""} border border-studio-ink/30 bg-studio-paper px-2.5 py-1 font-mono text-[0.7rem] text-studio-ink`}
                      >
                        {nodeNameMap.get(edge.from) ?? edge.from} <span className="opacity-60">{edge.label}</span>{" "}
                        {nodeNameMap.get(edge.to) ?? edge.to}
                      </li>
                    ))}
                  </ul>
                  {connectedEdgesForSelected.length > 6 && (
                    <button
                      type="button"
                      onClick={() => setShowAllEdges((v) => !v)}
                      aria-expanded={showAllEdges}
                      className="mt-2 min-h-11 font-mono text-xs font-bold uppercase underline underline-offset-4 lg:hidden"
                    >
                      {showAllEdges ? "Show fewer" : `Show all ${connectedEdgesForSelected.length}`}
                    </button>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href="/influence"
                      className="inline-flex min-h-11 items-center gap-1.5 border border-studio-ink bg-studio-ink px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-studio-paper hover:bg-studio-paper hover:text-studio-ink"
                    >
                      <span>Full influence map</span>
                      <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href="/impact"
                      className="inline-flex min-h-11 items-center gap-1.5 border border-studio-ink px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-studio-ink hover:bg-studio-ink hover:text-studio-paper"
                    >
                      <span>Impact map</span>
                      <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Part B: Sound & Living Yoruba Broadsheet (from 08) */}
          <div data-tour="sound-and-lingo" className="grid gap-8 border-t border-studio-ink pt-12 lg:grid-cols-2 lg:items-stretch">
            <div className="flex flex-col border-2 border-studio-ink bg-white p-5 shadow-[6px_6px_0_#0E0D0C] sm:p-6">
              <div className="flex items-baseline justify-between border-b border-studio-ink pb-4">
                <div>
                  <span className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-studio-ink/70">
                    NEW AND RECENT
                  </span>
                  <h3 className="mt-1 font-display text-3xl uppercase leading-none sm:text-4xl">
                    Latest Songs
                  </h3>
                </div>
                <Link
                  href="/songs"
                  className="inline-flex min-h-11 items-center font-mono text-xs font-bold uppercase underline underline-offset-4 hover:text-studio-red"
                >
                  All songs →
                </Link>
              </div>

              <ol className="mt-2 flex-1 divide-y divide-studio-ink/15">
                {latestSongs.map((song, idx) => (
                  <li
                    key={song.id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <div className="flex min-w-0 items-baseline gap-4">
                      <span className="font-mono text-[0.68rem] opacity-65">
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{song.title}</p>
                        <p className="truncate font-mono text-[0.68rem] opacity-75">
                          {song.artists ? `with ${song.artists}` : "Solo"}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="hidden border border-studio-ink/30 px-1.5 py-0.5 font-mono text-[0.6rem] uppercase sm:inline">
                        {song.type}
                      </span>
                      <span className="font-mono text-xs font-bold">{song.year}</span>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-5 flex items-center justify-between font-mono text-xs text-studio-ink/75">
                <span>
                  {stats.verifiedSongs}/{stats.totalSongs} verified ({verifiedPct}%)
                </span>
                <span>Embeds only</span>
              </div>
            </div>

            <div className="flex flex-col border-2 border-studio-ink bg-white p-5 shadow-[6px_6px_0_#0E0D0C] sm:p-6">
              <div className="flex items-baseline justify-between border-b border-studio-ink pb-4">
                <div>
                  <span className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-studio-ink/70">
                    YORÙBÁ STREET SLANG
                  </span>
                  <h3 className="mt-1 font-display text-3xl uppercase leading-none sm:text-4xl">
                    Street Lingo
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepSlang(-1)}
                    aria-label="Previous Yoruba term"
                    className="min-h-11 min-w-11 border border-studio-ink px-2.5 py-1 font-mono text-xs font-bold uppercase hover:bg-studio-ink hover:text-studio-paper"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSlang(1)}
                    aria-label="Next Yoruba term"
                    className="min-h-11 min-w-11 border border-studio-ink px-2.5 py-1 font-mono text-xs font-bold uppercase hover:bg-studio-ink hover:text-studio-paper"
                  >
                    Next
                  </button>
                </div>
              </div>

              {currentSlang && (
                <div
                  aria-live="polite"
                  onTouchStart={(e) => {
                    slangTouchX.current = e.touches[0]?.clientX ?? null;
                  }}
                  onTouchEnd={(e) => {
                    const start = slangTouchX.current;
                    const end = e.changedTouches[0]?.clientX;
                    slangTouchX.current = null;
                    if (start == null || end == null || Math.abs(end - start) < 40) return;
                    stepSlang(end < start ? 1 : -1);
                  }}
                  className="mt-5 flex-1 touch-pan-y border border-studio-ink bg-studio-paper p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between font-mono text-[0.68rem] uppercase text-studio-ink/65">
                    <span>
                      TERM {String(slangIndex + 1).padStart(2, "0")} /{" "}
                      {String(slang.length).padStart(2, "0")}
                      <span className="ml-2 lg:hidden">· swipe</span>
                    </span>
                    <span>
                      {currentSlang.songTitle} ({currentSlang.year})
                    </span>
                  </div>

                  <p className="mt-6 font-display text-[clamp(2.5rem,6vw,4.5rem)] uppercase leading-none text-studio-ink">
                    {currentSlang.term}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-3 border-y border-studio-ink/15 py-2.5 font-mono text-xs">
                    <span>/{currentSlang.phonetic}/</span>
                    <span className="opacity-45">·</span>
                    <span>Literal: &ldquo;{currentSlang.literal}&rdquo;</span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-studio-ink/85">
                    {currentSlang.meaning}
                  </p>
                  <PlayButton
                    cue={currentSlang.cue}
                    tone="light"
                    label={`Hear it in ${currentSlang.songTitle}`}
                    className="mt-4"
                  />

                  <div className="mt-5 flex justify-end">
                    <Link
                      href="/slang"
                      className={`inline-flex items-center gap-1.5 border border-studio-ink px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider ${spotBgClass}`}
                    >
                      <span>All slang</span>
                      <ArrowRight weight={OV_ICON_WEIGHT} className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* ACT VI: ARCHITECTURAL 5,003 KM BARIGA -> THE O2 2027 FINALE        */}
      {/* ------------------------------------------------------------------ */}
      <section
        data-tour="o2-countdown"
        className="border-t border-studio-paper/20 bg-studio-ink px-4 py-16 text-studio-paper sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          {/* Route: Bariga → The O2 as one dashed rule between two endpoints */}
          <div className="flex items-center gap-3 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-studio-paper/70 sm:text-xs">
            <span className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 ${spotBarClass}`} aria-hidden="true" />
              Bariga, Lagos
            </span>
            <span className="relative flex-1 border-b-2 border-dashed border-studio-paper/30" aria-hidden="true">
              <span className={`absolute -top-2.5 left-1/2 -translate-x-1/2 bg-studio-ink px-2 ${spotTextOnDarkClass}`}>
                5,003 km
              </span>
            </span>
            <span className="flex items-center gap-2">
              The O2, London
              <span className="h-2.5 w-2.5 border-2 border-studio-paper" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-10 grid gap-10 border-y border-studio-paper/20 py-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <span className={`font-mono text-xs uppercase tracking-[0.2em] ${spotTextOnDarkClass}`}>
                Next big night · Olamide live at The O2
              </span>
              <div className="mt-2 font-display text-[clamp(3.5rem,13vw,8rem)] leading-[0.86] text-studio-paper">
                25 · 03 · 2027
              </div>
            </div>
            <div className="lg:col-span-5">
              <dl className="grid grid-cols-3 border-2 border-studio-paper/80" aria-label="Countdown to The O2 show">
                {[
                  { label: "Days", value: daysLeft },
                  { label: "Hours", value: hoursLeft },
                  { label: "Min", value: minsLeft },
                ].map((unit, i) => (
                  <div key={unit.label} className={`px-3 py-3 ${i ? "border-l-2 border-studio-paper/80" : ""}`}>
                    <dd className={`font-display text-4xl leading-none tabular-nums sm:text-5xl ${spotTextOnDarkClass}`}>
                      {unit.value?.replace(/[^0-9-]/g, "")}
                    </dd>
                    <dt className="mt-1 font-mono text-[0.62rem] uppercase tracking-widest text-studio-paper/60">
                      {unit.label}
                    </dt>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm leading-relaxed text-studio-paper/75">
                From Coded Tunes sessions in Bariga to a London arena headline, backed by{" "}
                {stats.influenceNodes} artists and {stats.influenceEdges} documented connections.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Link
                  href="/impact"
                  className={`inline-flex min-h-11 items-center gap-2 border-2 border-studio-ink px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider shadow-[4px_4px_0_#F3EFE7] transition-transform hover:-translate-y-0.5 ${spotBgClass}`}
                >
                  <span>Route map</span>
                  <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                </Link>
                {[
                  { href: "/eras", label: "Eras" },
                  { href: "/albums", label: "Albums" },
                  { href: "/songs", label: "Songs" },
                  isHome ? { href: "/media", label: "Media" } : { href: "/lab", label: "Lab Index" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="inline-flex min-h-11 items-center border border-studio-paper/30 px-3 font-mono text-[0.7rem] uppercase text-studio-paper transition-colors hover:border-studio-spot hover:bg-studio-spot hover:text-studio-ink"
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
