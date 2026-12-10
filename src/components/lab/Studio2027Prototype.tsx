"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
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
  Lock,
  LockOpen,
  ShieldWarning,
} from "@phosphor-icons/react";
import { OV_ICON_WEIGHT } from "@/lib/icons";

gsap.registerPlugin(ScrollTrigger);

export interface StudioEra {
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

export interface Studio2027PrototypeProps {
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
}

type AccentMode = "danfo" | "oxide";
type UnitId = "relay" | "rack" | "filter";
type TakedownMode = "none" | "block-spotify" | "block-all";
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

const UNIT_TABS: Array<{ id: UnitId; code: string; title: string; subtitle: string }> = [
  {
    id: "relay",
    code: "UNIT 01",
    title: "Embed Gate & Takedown Relay",
    subtitle: "Models resolveEmbed() consent latch, provider counts & failover",
  },
  {
    id: "rack",
    code: "UNIT 02",
    title: "Six-Era Discography Cartridge Rack",
    subtitle: "Models 16 releases & proportional album track volume per era",
  },
  {
    id: "filter",
    code: "UNIT 03",
    title: "Three-Tier Catalogue Verification Filter",
    subtitle: "Models verified / documented / lore confidence proportions",
  },
];

const TIER_RULES: Record<
  Exclude<TierKey, "all">,
  { title: string; rule: string; action: string }
> = {
  verified: {
    title: "Tier 01 · Verified",
    rule: "Confirmed playable recording backed by a validated Spotify, YouTube, or Audiomack embed ID.",
    action: "Passes verify:spotify-ids / embed validation and renders directly in the persistent player.",
  },
  documented: {
    title: "Tier 02 · Documented",
    rule: "Cited release or guest appearance backed by Apple Music, press, or discography records, awaiting a verified embed.",
    action: "Promotion ladder: documented → verified once an automated or manual embed ID passes identity checks.",
  },
  lore: {
    title: "Tier 03 · Lore",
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

const NODE_W = 148;
const NODE_H = 38;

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

function buildOrthogonalPath(edge: StudioDiagramEdge): {
  d: string;
  labelX: number;
  labelY: number;
  isReachRail: boolean;
} {
  const from = DIAGRAM_COORDS[edge.from];
  const to = DIAGRAM_COORDS[edge.to];
  if (!from || !to) return { d: "", labelX: 0, labelY: 0, isReachRail: false };

  if (edge.from === "empire" && edge.to === "fireboy") {
    const startX = from.x + NODE_W / 2;
    const endX = to.x - NODE_W / 2;
    const railY = 442;
    return {
      d: `M ${startX} ${from.y + 8} L ${startX + 26} ${from.y + 8} L ${startX + 26} ${railY} L ${endX - 28} ${railY} L ${endX - 28} ${to.y + 8} L ${endX} ${to.y + 8}`,
      labelX: 356,
      labelY: railY,
      isReachRail: true,
    };
  }

  if (from.col === 2 && to.col === 4) {
    const startX = from.x + NODE_W / 2;
    const endX = to.x - NODE_W / 2;
    const laneOffset = to.y <= 184 ? 64 : to.y === 256 ? 220 : 428;
    const startY = to.y <= 184 ? from.y - 10 : to.y === 256 ? from.y : from.y + 10;
    const channelX1 = 468;
    const channelX2 = 720;
    if (to.y === 256) {
      const midY = 220;
      return {
        d: `M ${startX} ${startY} L ${channelX1} ${startY} L ${channelX1} ${midY} L ${channelX2} ${midY} L ${channelX2} ${to.y} L ${endX} ${to.y}`,
        labelX: 598,
        labelY: midY,
        isReachRail: false,
      };
    }
    return {
      d: `M ${startX} ${startY} L ${channelX1} ${startY} L ${channelX1} ${laneOffset} L ${channelX2} ${laneOffset} L ${channelX2} ${to.y} L ${endX} ${to.y}`,
      labelX: 598,
      labelY: laneOffset,
      isReachRail: false,
    };
  }

  const startX = from.x + NODE_W / 2;
  const endX = to.x - NODE_W / 2;
  const midX = Math.round((startX + endX) / 2);
  return {
    d: `M ${startX} ${from.y} L ${midX} ${from.y} L ${midX} ${to.y} L ${endX} ${to.y}`,
    labelX: midX,
    labelY: from.y === to.y ? from.y : to.y,
    isReachRail: false,
  };
}

export default function Studio2027Prototype({
  eras,
  albums,
  embedMetrics,
  verificationTiers,
  diagram,
  latestSongs,
  slang,
  stats,
}: Studio2027PrototypeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const vinylRef = useRef<HTMLDivElement>(null);
  const anatomyStageRef = useRef<HTMLDivElement>(null);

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
  const [consentGranted, setConsentGranted] = useState(true);
  const [takedownMode, setTakedownMode] = useState<TakedownMode>("none");
  const [selectedRackEraSlug, setSelectedRackEraSlug] = useState<string>(
    eras[eras.length - 1]?.slug ?? "legacy",
  );
  const [selectedTier, setSelectedTier] = useState<TierKey>("verified");

  // Act IV: Stepped Arc + ScrollTrigger Monograph
  const [scrollEraOrder, setScrollEraOrder] = useState<number>(1);

  // Act V: Orthogonal Dynasty + Yoruba Type Specimen
  const [edgeFilter, setEdgeFilter] = useState<EdgeFilter>("all");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("olamide");
  const [slangIndex, setSlangIndex] = useState<number>(0);

  const countdownRaw = useSyncExternalStore(
    subscribeMinute,
    getCountdownSnapshot,
    () => "---d:--h:--m",
  );
  const [daysLeft, hoursLeft, minsLeft] = countdownRaw.split(":");

  // Contrast-safe color tokens for Danfo / Oxide modes
  const spotFill = accentMode === "danfo" ? "#E8A800" : "#D9381E";
  const spotTint = accentMode === "danfo" ? "#FBE29A" : "#F2D3C5";
  const spotBgClass =
    accentMode === "danfo"
      ? "bg-[#E8A800] text-[#0E0D0C]"
      : "bg-[#D9381E] text-[#F3EFE7]";
  const spotBarClass =
    accentMode === "danfo" ? "bg-[#E8A800]" : "bg-[#D9381E]";
  const spotBorderClass =
    accentMode === "danfo" ? "border-[#E8A800]" : "border-[#D9381E]";
  const spotTextOnDarkClass =
    accentMode === "danfo" ? "text-[#E8A800]" : "text-[#FF6B52]";

  const heroEra =
    eras.find((e) => e.slug === heroEraSlug) ?? eras[eras.length - 1];
  const scrollEra =
    eras.find((e) => e.order === scrollEraOrder) ?? eras[0];
  const currentSlang = slang[slangIndex] ?? slang[0];
  const activeRackEra =
    eras.find((e) => e.slug === selectedRackEraSlug) ?? eras[eras.length - 1];
  const activeTierData =
    selectedTier === "all" ? null : verificationTiers[selectedTier];

  const maxEraTrackCount = Math.max(1, ...eras.map((e) => e.trackCount));
  const verifiedPct = Math.round(
    (stats.verifiedSongs / Math.max(stats.totalSongs, 1)) * 100,
  );

  // Unit 01 derived relay state
  const activeChannel: "locked" | "spotify" | "youtube" | "removed" = !consentGranted
    ? "locked"
    : takedownMode === "none"
      ? "spotify"
      : takedownMode === "block-spotify"
        ? "youtube"
        : "removed";

  const relayStatusMeta = {
    locked: {
      badge: "AWAITING CONSENT",
      output: "Zero iframes mounted. Provider scripts stay blocked until user consents.",
      activeProvider: "None (gated)",
    },
    spotify: {
      badge: "SPOTIFY ACTIVE",
      output: `resolveEmbed() selects Spotify track ID (${embedMetrics.spotifyCount} tracks indexed).`,
      activeProvider: "Spotify (Primary)",
    },
    youtube: {
      badge: "FAILOVER → YOUTUBE",
      output: `Spotify blocked in takedown list → resolveEmbed() falls back to YouTube (${embedMetrics.youtubeCount} tracks indexed).`,
      activeProvider: "YouTube (Fallback)",
    },
    removed: {
      badge: "TAKEDOWN NOTICE",
      output: "All providers blocked → removed=true. Renders legal takedown text, never an empty frame.",
      activeProvider: "Removed (Text Notice)",
    },
  }[activeChannel];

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

  // GSAP isometric anatomy transitions
  useEffect(() => {
    const stage = anatomyStageRef.current;
    if (!stage) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      const applyState = (duration: number) => {
        const ease = "power3.out";

        gsap.to("[data-iso='relay-top']", {
          y: exploded ? -28 : 0,
          duration,
          ease,
        });
        gsap.to("[data-iso='relay-base']", {
          y: exploded ? 20 : 0,
          duration,
          ease,
        });
        gsap.to("[data-iso='relay-switch']", {
          y: consentGranted ? -4 : 3,
          duration: duration * 0.7,
          ease,
        });
        const armAngle =
          activeChannel === "spotify"
            ? -22
            : activeChannel === "youtube"
              ? 4
              : activeChannel === "removed"
                ? 28
                : -38;
        gsap.to("[data-iso='relay-arm']", {
          rotation: armAngle,
          transformOrigin: "238px 186px",
          duration,
          ease,
        });

        eras.forEach((era, idx) => {
          const isSelected = era.slug === selectedRackEraSlug;
          gsap.to(`[data-iso='era-cart-${idx}']`, {
            x: exploded ? idx * 8 : isSelected ? 22 : 0,
            y: exploded ? idx * 4 - 8 : isSelected ? 11 : 0,
            duration,
            ease,
          });
        });

        const tierLift =
          selectedTier === "verified"
            ? { t1: 0, t2: 14, t3: 24 }
            : selectedTier === "documented"
              ? { t1: -24, t2: 0, t3: 18 }
              : selectedTier === "lore"
                ? { t1: -32, t2: -18, t3: 0 }
                : { t1: 0, t2: 0, t3: 0 };

        gsap.to("[data-iso='tier-verified']", {
          y: exploded ? -32 : tierLift.t1,
          duration,
          ease,
        });
        gsap.to("[data-iso='tier-documented']", {
          y: exploded ? 0 : tierLift.t2,
          duration,
          ease,
        });
        gsap.to("[data-iso='tier-lore']", {
          y: exploded ? 32 : tierLift.t3,
          duration,
          ease,
        });
      };

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        applyState(0.4);
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        applyState(0);
      });
    }, stage);

    return () => ctx.revert();
  }, [
    activeUnit,
    activeChannel,
    consentGranted,
    exploded,
    selectedRackEraSlug,
    selectedTier,
    eras,
  ]);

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
      {/* ARCHITECTURAL TOP RAIL + LIVE SPOT ACCENT SWITCHER                 */}
      {/* ------------------------------------------------------------------ */}
      <div className="border-b border-[#F3EFE7]/20 bg-[#0E0D0C] px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 font-mono text-[0.7rem] uppercase tracking-[0.14em]">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/lab"
              className="inline-flex items-center gap-1.5 border border-[#F3EFE7]/30 px-2.5 py-1 text-[#F3EFE7] transition-colors hover:border-[#E8A800] hover:bg-[#E8A800] hover:text-[#0E0D0C]"
            >
              <ArrowLeft weight={OV_ICON_WEIGHT} className="h-3 w-3" />
              <span>Lab</span>
            </Link>
            <span className="text-[#F3EFE7]/80">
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
                  className="text-[#F3EFE7]/70 transition-colors hover:text-[#F3EFE7]"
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
                    ? "border-[#E8A800] bg-[#E8A800] text-[#0E0D0C]"
                    : "border-[#F3EFE7]/30 text-[#F3EFE7]/80 hover:border-[#F3EFE7]"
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
                    ? "border-[#D9381E] bg-[#D9381E] text-[#F3EFE7]"
                    : "border-[#F3EFE7]/30 text-[#F3EFE7]/80 hover:border-[#F3EFE7]"
                }`}
              >
                Oxide
              </button>
            </div>

            <span className={`border-l border-[#F3EFE7]/20 pl-3 ${spotTextOnDarkClass}`}>
              O2 · {daysLeft} {hoursLeft} {minsLeft}
            </span>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* ACT I: PULL-OUT VINYL SLEEVE HERO + TELEMETRY STRIP (08 + 07)     */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-b border-[#F3EFE7]/20 px-4 pt-10 pb-0 sm:px-8 lg:pt-14">
        <div className="mx-auto max-w-7xl pb-12 lg:pb-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div
                data-s27-hero
                className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.18em]"
              >
                <span className={`px-2 py-0.5 font-bold ${spotBgClass}`}>
                  2027 FLAGSHIP STUDY
                </span>
                <span className="text-[#F3EFE7]/65">
                  RECORD MONOGRAPH × TRUTH-FIRST ANATOMY
                </span>
              </div>

              <h1
                data-s27-hero
                className="mt-5 font-display text-[clamp(4rem,13vw,10rem)] uppercase leading-[0.86] tracking-tight text-[#F3EFE7]"
              >
                OLAMIDÉ
              </h1>

              <p
                data-s27-hero
                className={`mt-5 max-w-xl border-l-2 pl-4 text-base leading-relaxed text-[#F3EFE7]/80 sm:text-lg ${spotBorderClass}`}
              >
                Uniting physical record materiality with data-bound systems anatomy.
                Pull any pressing era on stage, open the 16-record gatefold shelf,
                and inspect how the archive verifies every cut.
              </p>

              {/* 6-Era Pressing Selector Rail */}
              <div data-s27-hero className="mt-8">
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
                            ? spotBgClass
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
            </div>

            {/* Right Interactive Pull-Out Vinyl Sleeve */}
            <div data-s27-hero className="lg:col-span-5">
              {heroEra && (
                <div className="border border-[#F3EFE7]/25 bg-[#161412] p-5 sm:p-6">
                  <div className="relative mx-auto flex max-w-[350px] items-center">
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
                        <circle cx="100" cy="100" r="30" fill={spotFill} />
                        <circle cx="100" cy="100" r="6" fill="#0E0D0C" />
                      </svg>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#F3EFE7]/20 pt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className={`font-mono text-[0.65rem] uppercase tracking-widest ${spotTextOnDarkClass}`}>
                          ERA 0{heroEra.order} · {heroEra.title}
                        </span>
                        <h2 className="mt-1 font-display text-2xl uppercase leading-none text-[#F3EFE7]">
                          {heroEra.flagshipAlbumTitle} ({heroEra.flagshipYear})
                        </h2>
                      </div>
                      <Link
                        href={`/albums/${heroEra.flagshipAlbumSlug}`}
                        className="inline-flex shrink-0 items-center gap-1 border border-[#F3EFE7]/30 px-2.5 py-1 font-mono text-[0.68rem] uppercase text-[#F3EFE7] transition-colors hover:border-[#F3EFE7] hover:bg-[#F3EFE7] hover:text-[#0E0D0C]"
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

        {/* Hairline 4-Column Archive Telemetry Strip (from Prototype 07) */}
        <dl className="mx-auto grid max-w-7xl grid-cols-2 border-t border-[#F3EFE7]/20 sm:grid-cols-4">
          {[
            { label: "Era Chapters", value: String(stats.totalEras).padStart(2, "0") },
            {
              label: "Discography",
              value: `${stats.totalAlbums} pressings · ${embedMetrics.albumTrackCount} cuts`,
            },
            {
              label: "Catalogue Ledger",
              value: `${stats.totalSongs} (${stats.verifiedSongs} verified)`,
            },
            {
              label: "Influence Web",
              value: `${stats.influenceNodes} nodes · ${stats.influenceEdges} edges`,
            },
          ].map((metric, idx) => (
            <div
              key={metric.label}
              className={`px-4 py-4 sm:px-5 ${idx > 0 ? "border-t border-[#F3EFE7]/20 sm:border-t-0 sm:border-l" : ""}`}
            >
              <dt className="font-mono text-[0.62rem] uppercase tracking-widest text-[#F3EFE7]/55">
                {metric.label}
              </dt>
              <dd className="mt-1 font-display text-lg uppercase tracking-wide text-[#F3EFE7] sm:text-xl">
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
        id="s27-shelf"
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
              Select any spine OV-01 — OV-{String(albums.length).padStart(2, "0")}
            </p>
          </div>

          {/* Desktop Horizontal Spines */}
          <div className="mt-8 hidden h-[420px] border-t border-b border-l border-[#0E0D0C] lg:flex">
            {albums.map((album) => {
              const isOpen = album.slug === activeSpineSlug;
              if (isOpen) {
                return (
                  <div
                    key={album.slug}
                    className="flex flex-[6] flex-col justify-between border-r border-[#0E0D0C] bg-[#0E0D0C] p-6 text-[#F3EFE7]"
                  >
                    <div className={`flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-widest ${spotTextOnDarkClass}`}>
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
                          className={`mt-2 inline-flex items-center gap-1.5 border border-transparent px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors hover:bg-[#F3EFE7] hover:text-[#0E0D0C] ${spotBgClass}`}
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

          {/* Mobile & Tablet Vertical Spines */}
          <div className="mt-6 divide-y divide-[#0E0D0C]/25 border border-[#0E0D0C] lg:hidden">
            {albums.map((album) => {
              const isOpen = album.slug === activeSpineSlug;
              return (
                <div
                  key={album.slug}
                  className={isOpen ? "bg-[#0E0D0C] text-[#F3EFE7]" : "bg-[#F3EFE7]"}
                >
                  <button
                    type="button"
                    onClick={() => setActiveSpineSlug(album.slug)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <div className="flex min-w-0 items-baseline gap-3">
                      <span className="font-mono text-[0.65rem] opacity-70">
                        {album.catalogCode}
                      </span>
                      <span className="truncate font-display text-xl uppercase">
                        {album.title}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-xs">{album.year}</span>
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
                        <p className={`font-mono text-[0.68rem] uppercase ${spotTextOnDarkClass}`}>
                          {album.type} · {album.trackCount} tracks
                        </p>
                        <p className="font-mono text-[0.68rem] uppercase text-[#F3EFE7]/70">
                          {album.era.replace(/-/g, " ")}
                        </p>
                        <Link
                          href={`/albums/${album.slug}`}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 font-mono text-[0.68rem] font-bold uppercase ${spotBgClass}`}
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
      {/* ACT III: TRUTH-FIRST ISOMETRIC ANATOMY LAB (from 07)               */}
      {/* ------------------------------------------------------------------ */}
      <section
        id="s27-anatomy"
        className="border-y border-[#F3EFE7]/20 bg-[#0E0D0C] px-4 py-16 sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className={`inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.2em] ${spotTextOnDarkClass}`}>
                <Cpu weight={OV_ICON_WEIGHT} className="h-4 w-4" />
                <span>ACT III · TRUTH-FIRST SYSTEMS ANATOMY</span>
              </span>
              <h2 className="mt-2 font-display text-4xl uppercase leading-none text-[#F3EFE7] sm:text-5xl">
                {currentUnitMeta.code}: {currentUnitMeta.title}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Isometric system models">
              {UNIT_TABS.map((tab) => {
                const selected = activeUnit === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveUnit(tab.id)}
                    className={`min-h-10 border px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
                      selected
                        ? `${spotBgClass} border-transparent`
                        : "border-[#F3EFE7]/30 bg-transparent text-[#F3EFE7] hover:border-[#F3EFE7]"
                    }`}
                  >
                    {tab.code}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid border border-[#0E0D0C] bg-white text-[#0E0D0C] lg:grid-cols-12">
            {/* Left SVG Instrument Stage */}
            <div
              ref={anatomyStageRef}
              className="flex flex-col justify-between border-b border-[#0E0D0C] bg-white p-5 lg:col-span-7 lg:border-r lg:border-b-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E0D0C]/15 pb-3">
                <span className="font-mono text-[0.68rem] uppercase tracking-wider text-[#4A423A]">
                  {currentUnitMeta.subtitle}
                </span>
                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  aria-pressed={exploded}
                  className={`inline-flex min-h-10 items-center gap-1.5 border border-[#0E0D0C] px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider ${
                    exploded ? "bg-[#0E0D0C] text-[#F3EFE7]" : "bg-[#F3EFE7] text-[#0E0D0C]"
                  }`}
                >
                  <ArrowsOutSimple weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                  <span>{exploded ? "Assemble Layers" : "Exploded Layers"}</span>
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
                  <svg
                    viewBox="0 0 480 350"
                    className="mx-auto w-full max-w-[520px]"
                    role="img"
                    aria-label={`Embed gate and takedown relay schematic currently showing ${relayStatusMeta.badge}`}
                  >
                    <g data-iso="relay-base">
                      <polygon
                        points="240,318 392,242 240,166 88,242"
                        fill="#0E0D0C"
                        opacity="0.14"
                      />
                      <polygon
                        points="240,304 388,230 388,202 240,276"
                        fill="#E9E2D3"
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <polygon
                        points="240,304 92,230 92,202 240,276"
                        fill="#F3EFE7"
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <polygon
                        points="240,276 388,202 240,128 92,202"
                        fill="#2B2621"
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <text
                        x="114"
                        y="256"
                        fontFamily="monospace"
                        fontSize="9"
                        fontWeight="700"
                        fill="#0E0D0C"
                      >
                        ZERO HOSTED AUDIO · EMBED RELAY
                      </text>

                      {[
                        {
                          label: `SP · ${embedMetrics.spotifyCount}`,
                          yOffset: 0,
                          active: activeChannel === "spotify",
                          blocked: takedownMode !== "none",
                        },
                        {
                          label: `YT · ${embedMetrics.youtubeCount}`,
                          yOffset: 24,
                          active: activeChannel === "youtube",
                          blocked: takedownMode === "block-all",
                        },
                        {
                          label: `AM · ${embedMetrics.audiomackCount}`,
                          yOffset: 48,
                          active: false,
                          blocked: takedownMode === "block-all",
                        },
                      ].map((bus) => {
                        const yBase = 166 + bus.yOffset;
                        return (
                          <g key={bus.label}>
                            <polygon
                              points={`152,${yBase} 214,${yBase - 31} 232,${yBase - 22} 170,${yBase + 9}`}
                              fill={
                                bus.active
                                  ? spotFill
                                  : bus.blocked
                                    ? "#4A423A"
                                    : "#F3EFE7"
                              }
                              stroke="#0E0D0C"
                              strokeWidth="1.6"
                              strokeLinejoin="round"
                            />
                            <text
                              x="156"
                              y={yBase + 2}
                              fontFamily="monospace"
                              fontSize="8.5"
                              fontWeight="700"
                              fill={bus.blocked && !bus.active ? "#B8AFA2" : "#0E0D0C"}
                            >
                              {bus.label}
                            </text>
                          </g>
                        );
                      })}

                      <g data-iso="relay-arm">
                        <line
                          x1="238"
                          y1="186"
                          x2="314"
                          y2="186"
                          stroke={
                            activeChannel === "removed"
                              ? "#D9381E"
                              : activeChannel === "locked"
                                ? "#B8AFA2"
                                : spotFill
                          }
                          strokeWidth="6"
                          strokeLinecap="round"
                        />
                        <circle
                          cx="238"
                          cy="186"
                          r="11"
                          fill="#FFFFFF"
                          stroke="#0E0D0C"
                          strokeWidth="2"
                        />
                        <circle cx="238" cy="186" r="4" fill="#0E0D0C" />
                      </g>

                      <polygon
                        points="286,214 344,185 362,194 304,223"
                        fill={
                          activeChannel === "removed"
                            ? "#D9381E"
                            : activeChannel === "locked"
                              ? "#4A423A"
                              : spotFill
                        }
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <text
                        x="260"
                        y="272"
                        fontFamily="monospace"
                        fontSize="9.5"
                        fontWeight="700"
                        fill="#0E0D0C"
                      >
                        OUT: {relayStatusMeta.badge}
                      </text>
                    </g>

                    <g data-iso="relay-top">
                      <polygon
                        points="240,148 388,74 388,124 240,198"
                        fill="#E9E2D3"
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <polygon
                        points="240,148 92,74 92,124 240,198"
                        fill="#F3EFE7"
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <polygon
                        points="240,28 388,102 240,176 92,102"
                        fill="#FFFFFF"
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <polygon
                        points="126,118 174,142 174,151 126,127"
                        fill={consentGranted ? spotFill : "#B8AFA2"}
                        stroke="#0E0D0C"
                        strokeWidth="1.6"
                      />
                      <polygon
                        points="240,60 288,84 240,108 192,84"
                        fill="#E9E2D3"
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <g data-iso="relay-switch">
                        <polygon
                          points="240,54 274,71 240,88 206,71"
                          fill={consentGranted ? spotFill : "#B8AFA2"}
                          stroke="#0E0D0C"
                          strokeWidth="1.8"
                          strokeLinejoin="round"
                        />
                        <text
                          x="218"
                          y="74"
                          fontFamily="monospace"
                          fontSize="8.5"
                          fontWeight="700"
                          fill="#0E0D0C"
                        >
                          {consentGranted ? "CONSENT ON" : "LOCKED"}
                        </text>
                      </g>
                      <text
                        x="266"
                        y="112"
                        fontFamily="monospace"
                        fontSize="8.5"
                        fontWeight="700"
                        fill="#0E0D0C"
                      >
                        {embedMetrics.multiProviderCount} MULTI-PROVIDER
                      </text>
                    </g>
                  </svg>
                )}

                {activeUnit === "rack" && (
                  <svg
                    viewBox="0 0 480 350"
                    className="mx-auto w-full max-w-[520px]"
                    role="img"
                    aria-label="Isometric six-era discography cartridge rack with proportional album track bars"
                  >
                    <polygon
                      points="232,318 408,230 232,142 56,230"
                      fill="#0E0D0C"
                      opacity="0.14"
                    />
                    <polygon
                      points="178,196 68,141 68,238 178,293"
                      fill="#F3EFE7"
                      stroke="#0E0D0C"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="178,196 364,103 364,200 178,293"
                      fill="#E9E2D3"
                      stroke="#0E0D0C"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="254,50 364,103 178,196 68,141"
                      fill="#FFFFFF"
                      stroke="#0E0D0C"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <text
                      x="80"
                      y="236"
                      fontFamily="monospace"
                      fontSize="8.5"
                      fontWeight="700"
                      fill="#0E0D0C"
                    >
                      {stats.totalAlbums} RELEASES · {embedMetrics.albumTrackCount} TRACKS
                    </text>

                    {eras.map((era, idx) => {
                      const isSelected = era.slug === selectedRackEraSlug;
                      const barHeight = Math.max(
                        12,
                        Math.round((era.trackCount / maxEraTrackCount) * 48),
                      );
                      const bx = 136 + idx * 29;
                      const by = 148 - idx * 14.5;
                      return (
                        <g key={`bar-${era.slug}`}>
                          <rect
                            x={bx}
                            y={by - barHeight}
                            width="15"
                            height={barHeight}
                            fill={isSelected ? spotFill : "#4A423A"}
                            stroke="#0E0D0C"
                            strokeWidth="1.5"
                          />
                          <text
                            x={bx + 1}
                            y={by - barHeight - 4}
                            fontFamily="monospace"
                            fontSize="8"
                            fontWeight="700"
                            fill="#0E0D0C"
                          >
                            {era.trackCount}
                          </text>
                        </g>
                      );
                    })}

                    {eras.map((era, idx) => {
                      const isSelected = era.slug === selectedRackEraSlug;
                      const cx = 198 + idx * 27;
                      const cy = 200 - idx * 13.5;
                      return (
                        <g key={era.slug} data-iso={`era-cart-${idx}`}>
                          <polygon
                            points={`${cx},${cy} ${cx + 22},${cy - 11} ${cx + 22},${cy + 58} ${cx},${cy + 69}`}
                            fill={isSelected ? spotFill : "#FFFFFF"}
                            stroke="#0E0D0C"
                            strokeWidth="1.7"
                            strokeLinejoin="round"
                          />
                          <polygon
                            points={`${cx},${cy} ${cx + 22},${cy - 11} ${cx + 4},${cy - 20} ${cx - 18},${cy - 9}`}
                            fill={isSelected ? spotTint : "#E9E2D3"}
                            stroke="#0E0D0C"
                            strokeWidth="1.7"
                            strokeLinejoin="round"
                          />
                          <polygon
                            points={`${cx},${cy} ${cx - 18},${cy - 9} ${cx - 18},${cy + 60} ${cx},${cy + 69}`}
                            fill={isSelected ? spotFill : "#F3EFE7"}
                            stroke="#0E0D0C"
                            strokeWidth="1.7"
                            strokeLinejoin="round"
                          />
                          <text
                            x={cx + 3}
                            y={cy + 24}
                            fontFamily="monospace"
                            fontSize="8.5"
                            fontWeight="700"
                            fill="#0E0D0C"
                          >
                            0{era.order}
                          </text>
                          <text
                            x={cx + 3}
                            y={cy + 36}
                            fontFamily="monospace"
                            fontSize="7"
                            fill="#0E0D0C"
                          >
                            {era.albumsCount}R
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}

                {activeUnit === "filter" && (
                  <svg
                    viewBox="0 0 480 350"
                    className="mx-auto w-full max-w-[520px]"
                    role="img"
                    aria-label={`Three-tier verification filter showing ${verificationTiers.verified.pct}% verified, ${verificationTiers.documented.pct}% documented, and ${verificationTiers.lore.pct}% lore`}
                  >
                    <ellipse cx="240" cy="306" rx="132" ry="38" fill="#0E0D0C" opacity="0.14" />

                    <g data-iso="tier-lore">
                      <path
                        d="M 122 238 L 122 274 A 118 36 0 0 0 358 274 L 358 238"
                        fill={
                          selectedTier === "lore" || selectedTier === "all"
                            ? "#F3EFE7"
                            : "#E9E2D3"
                        }
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                      />
                      <ellipse
                        cx="240"
                        cy="238"
                        rx="118"
                        ry="36"
                        fill={selectedTier === "lore" ? spotTint : "#FFFFFF"}
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                      />
                      <rect
                        x="166"
                        y="272"
                        width="148"
                        height="10"
                        fill="#FFFFFF"
                        stroke="#0E0D0C"
                        strokeWidth="1.4"
                      />
                      <rect
                        x="166"
                        y="272"
                        width={Math.max(8, Math.round((verificationTiers.lore.pct / 100) * 148))}
                        height="10"
                        fill={selectedTier === "lore" ? spotFill : "#4A423A"}
                      />
                      <text
                        x="166"
                        y="296"
                        fontFamily="monospace"
                        fontSize="9"
                        fontWeight="700"
                        fill="#0E0D0C"
                      >
                        T3 LORE · {verificationTiers.lore.count} ({verificationTiers.lore.pct}%)
                      </text>
                    </g>

                    <g data-iso="tier-documented">
                      <path
                        d="M 134 170 L 134 206 A 106 32 0 0 0 346 206 L 346 170"
                        fill={selectedTier === "documented" ? spotTint : "#E9E2D3"}
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                      />
                      <ellipse
                        cx="240"
                        cy="170"
                        rx="106"
                        ry="32"
                        fill={selectedTier === "documented" ? spotFill : "#F3EFE7"}
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                      />
                      <rect
                        x="170"
                        y="202"
                        width="140"
                        height="10"
                        fill="#FFFFFF"
                        stroke="#0E0D0C"
                        strokeWidth="1.4"
                      />
                      <rect
                        x="170"
                        y="202"
                        width={Math.max(8, Math.round((verificationTiers.documented.pct / 100) * 140))}
                        height="10"
                        fill={selectedTier === "documented" ? spotFill : "#1F2A63"}
                      />
                      <text
                        x="166"
                        y="225"
                        fontFamily="monospace"
                        fontSize="9"
                        fontWeight="700"
                        fill="#0E0D0C"
                      >
                        T2 DOCUMENTED · {verificationTiers.documented.count} ({verificationTiers.documented.pct}%)
                      </text>
                    </g>

                    <g data-iso="tier-verified">
                      <path
                        d="M 146 98 L 146 136 A 94 28 0 0 0 334 136 L 334 98"
                        fill={
                          selectedTier === "verified" || selectedTier === "all"
                            ? spotFill
                            : "#FFFFFF"
                        }
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                      />
                      <ellipse
                        cx="240"
                        cy="98"
                        rx="94"
                        ry="28"
                        fill={
                          selectedTier === "verified" || selectedTier === "all"
                            ? spotTint
                            : "#FFFFFF"
                        }
                        stroke="#0E0D0C"
                        strokeWidth="1.8"
                      />
                      <ellipse cx="240" cy="98" rx="46" ry="14" fill="#0E0D0C" />
                      <text
                        x="212"
                        y="101"
                        fontFamily="monospace"
                        fontSize="9"
                        fontWeight="700"
                        fill="#F3EFE7"
                      >
                        {verificationTiers.verified.pct}% PASS
                      </text>
                      <rect
                        x="176"
                        y="132"
                        width="128"
                        height="10"
                        fill="#FFFFFF"
                        stroke="#0E0D0C"
                        strokeWidth="1.4"
                      />
                      <rect
                        x="176"
                        y="132"
                        width={Math.max(8, Math.round((verificationTiers.verified.pct / 100) * 128))}
                        height="10"
                        fill="#0E0D0C"
                      />
                      <text
                        x="168"
                        y="156"
                        fontFamily="monospace"
                        fontSize="9"
                        fontWeight="700"
                        fill="#0E0D0C"
                      >
                        T1 VERIFIED · {verificationTiers.verified.count} ({verificationTiers.verified.pct}%)
                      </text>
                    </g>

                    <line
                      x1="66"
                      y1="98"
                      x2="66"
                      y2="274"
                      stroke="#0E0D0C"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                    <text x="20" y="186" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="#0E0D0C">
                      {embedMetrics.totalSongs} CUTS
                    </text>
                  </svg>
                )}
              </div>

              {/* Unit Controls */}
              {activeUnit === "relay" && (
                <div className="flex flex-wrap items-center gap-2 border-t border-[#0E0D0C]/15 pt-4">
                  <button
                    type="button"
                    onClick={() => setConsentGranted((v) => !v)}
                    aria-pressed={consentGranted}
                    className={`inline-flex min-h-10 items-center gap-1.5 border border-[#0E0D0C] px-3 py-1.5 font-mono text-xs font-bold uppercase ${
                      consentGranted ? spotBgClass : "bg-[#0E0D0C] text-[#F3EFE7]"
                    }`}
                  >
                    {consentGranted ? (
                      <LockOpen weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                    ) : (
                      <Lock weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                    )}
                    <span>{consentGranted ? "Consent: Granted" : "Consent: Locked"}</span>
                  </button>

                  {(
                    [
                      { id: "none", label: "No Takedown" },
                      { id: "block-spotify", label: "Block Spotify" },
                      { id: "block-all", label: "Block All Providers" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTakedownMode(opt.id)}
                      aria-pressed={takedownMode === opt.id}
                      className={`inline-flex min-h-10 items-center gap-1 border border-[#0E0D0C] px-3 py-1.5 font-mono text-xs font-bold uppercase ${
                        takedownMode === opt.id
                          ? "bg-[#0E0D0C] text-[#F3EFE7]"
                          : "bg-[#F3EFE7] text-[#0E0D0C]"
                      }`}
                    >
                      {opt.id !== "none" && (
                        <ShieldWarning weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                      )}
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {activeUnit === "rack" && (
                <div className="flex flex-wrap gap-1.5 border-t border-[#0E0D0C]/15 pt-4">
                  {eras.map((era) => {
                    const isSelected = era.slug === selectedRackEraSlug;
                    return (
                      <button
                        key={era.slug}
                        type="button"
                        onClick={() => setSelectedRackEraSlug(era.slug)}
                        aria-pressed={isSelected}
                        className={`min-h-10 border border-[#0E0D0C] px-2.5 py-1 font-mono text-xs font-bold uppercase ${
                          isSelected ? spotBgClass : "bg-[#F3EFE7] text-[#0E0D0C]"
                        }`}
                      >
                        0{era.order} · {era.title}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeUnit === "filter" && (
                <div className="flex flex-wrap gap-2 border-t border-[#0E0D0C]/15 pt-4">
                  {(["all", "verified", "documented", "lore"] as const).map((tier) => {
                    const isSelected = selectedTier === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setSelectedTier(tier)}
                        aria-pressed={isSelected}
                        className={`min-h-10 border border-[#0E0D0C] px-3 py-1.5 font-mono text-xs font-bold uppercase ${
                          isSelected ? spotBgClass : "bg-[#F3EFE7] text-[#0E0D0C]"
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
            <div className="flex flex-col justify-between bg-[#F3EFE7] p-6 lg:col-span-5">
              {activeUnit === "relay" && (
                <div aria-live="polite" className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#0E0D0C]/20 pb-3">
                    <span className={`px-2 py-0.5 font-mono text-xs font-bold uppercase ${spotBgClass}`}>
                      {relayStatusMeta.badge}
                    </span>
                    <span className="font-mono text-xs uppercase text-[#4A423A]">
                      src/lib/embeds.ts
                    </span>
                  </div>
                  <h3 className="font-display text-2xl uppercase text-[#0E0D0C]">
                    Active Output: {relayStatusMeta.activeProvider}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#0E0D0C]">
                    {relayStatusMeta.output}
                  </p>
                  <dl className="grid grid-cols-2 gap-2 border-t border-[#0E0D0C]/20 pt-4 font-mono text-xs">
                    <div className="border border-[#0E0D0C]/25 bg-white p-3">
                      <dt className="text-[0.65rem] uppercase text-[#4A423A]">Playable Cuts</dt>
                      <dd className="mt-1 font-bold text-[#0E0D0C]">
                        {embedMetrics.playableCount} / {embedMetrics.totalSongs}
                      </dd>
                    </div>
                    <div className="border border-[#0E0D0C]/25 bg-white p-3">
                      <dt className="text-[0.65rem] uppercase text-[#4A423A]">Multi-Provider</dt>
                      <dd className="mt-1 font-bold text-[#0E0D0C]">
                        {embedMetrics.multiProviderCount} with fallback
                      </dd>
                    </div>
                    <div className="border border-[#0E0D0C]/25 bg-white p-3">
                      <dt className="text-[0.65rem] uppercase text-[#4A423A]">Spotify / YouTube</dt>
                      <dd className="mt-1 font-bold text-[#0E0D0C]">
                        {embedMetrics.spotifyCount} / {embedMetrics.youtubeCount}
                      </dd>
                    </div>
                    <div className="border border-[#0E0D0C]/25 bg-white p-3">
                      <dt className="text-[0.65rem] uppercase text-[#4A423A]">Hosted Audio</dt>
                      <dd className="mt-1 font-bold text-[#0E0D0C]">0 files (embeds only)</dd>
                    </div>
                  </dl>
                  <div className="pt-2">
                    <Link
                      href="/songs"
                      className="inline-flex items-center gap-1.5 border border-[#0E0D0C] bg-[#0E0D0C] px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#F3EFE7] hover:bg-white hover:text-[#0E0D0C]"
                    >
                      <span>Open /songs Player</span>
                      <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}

              {activeUnit === "rack" && activeRackEra && (
                <div aria-live="polite" className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#0E0D0C]/20 pb-3">
                    <span className={`px-2 py-0.5 font-mono text-xs font-bold uppercase ${spotBgClass}`}>
                      CARTRIDGE 0{activeRackEra.order}
                    </span>
                    <span className="font-mono text-xs uppercase text-[#4A423A]">
                      {activeRackEra.years}
                    </span>
                  </div>
                  <h3 className="font-display text-3xl uppercase text-[#0E0D0C]">
                    {activeRackEra.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#0E0D0C]">
                    {activeRackEra.thesis}
                  </p>
                  <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                    <div className="border border-[#0E0D0C]/25 bg-white p-2.5">
                      <div className="text-[0.62rem] uppercase text-[#4A423A]">Releases</div>
                      <div className="mt-1 font-bold">{activeRackEra.albumsCount}</div>
                    </div>
                    <div className="border border-[#0E0D0C]/25 bg-white p-2.5">
                      <div className="text-[0.62rem] uppercase text-[#4A423A]">Album Tracks</div>
                      <div className="mt-1 font-bold">{activeRackEra.trackCount}</div>
                    </div>
                    <div className="border border-[#0E0D0C]/25 bg-white p-2.5">
                      <div className="text-[0.62rem] uppercase text-[#4A423A]">Beats</div>
                      <div className="mt-1 font-bold">{activeRackEra.momentsCount}</div>
                    </div>
                  </div>
                  <div className="border-t border-[#0E0D0C]/20 pt-3">
                    <div className="font-mono text-[0.65rem] uppercase tracking-wider text-[#4A423A]">
                      Releases inside Cartridge 0{activeRackEra.order}
                    </div>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {activeRackEra.albumTitles.map((title) => (
                        <li
                          key={title}
                          className="border border-[#0E0D0C]/30 bg-white px-2 py-1 font-mono text-[0.7rem] text-[#0E0D0C]"
                        >
                          {title}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2">
                    <Link
                      href={`/eras/${activeRackEra.slug}`}
                      className="inline-flex items-center gap-1.5 border border-[#0E0D0C] bg-[#0E0D0C] px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#F3EFE7] hover:bg-white hover:text-[#0E0D0C]"
                    >
                      <span>Open {activeRackEra.title}</span>
                      <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}

              {activeUnit === "filter" && (
                <div aria-live="polite" className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#0E0D0C]/20 pb-3">
                    <span className={`px-2 py-0.5 font-mono text-xs font-bold uppercase ${spotBgClass}`}>
                      {selectedTier === "all"
                        ? "FULL LADDER"
                        : TIER_RULES[selectedTier].title}
                    </span>
                    <span className="font-mono text-xs uppercase text-[#4A423A]">
                      {activeTierData
                        ? `${activeTierData.count} cuts (${activeTierData.pct}%)`
                        : `${embedMetrics.totalSongs} total cuts`}
                    </span>
                  </div>

                  {selectedTier === "all" ? (
                    <div className="space-y-2">
                      {(["verified", "documented", "lore"] as const).map((tierKey) => (
                        <div key={tierKey} className="border border-[#0E0D0C]/25 bg-white p-3">
                          <div className="flex items-center justify-between font-mono text-xs font-bold uppercase">
                            <span>{TIER_RULES[tierKey].title}</span>
                            <span>
                              {verificationTiers[tierKey].count} ({verificationTiers[tierKey].pct}%)
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#4A423A]">
                            {TIER_RULES[tierKey].rule}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <>
                      <p className="text-sm leading-relaxed text-[#0E0D0C]">
                        {TIER_RULES[selectedTier].rule}
                      </p>
                      <p className="border-l-4 border-[#0E0D0C] pl-3 font-mono text-xs text-[#4A423A]">
                        {TIER_RULES[selectedTier].action}
                      </p>
                      <div className="border-t border-[#0E0D0C]/20 pt-3">
                        <div className="font-mono text-[0.65rem] uppercase tracking-wider text-[#4A423A]">
                          Real Catalogue Samples ({selectedTier})
                        </div>
                        <ul className="mt-2 space-y-1.5">
                          {activeTierData?.samples.map((song) => (
                            <li
                              key={song.id}
                              className="flex items-center justify-between border border-[#0E0D0C]/25 bg-white px-3 py-2 text-xs"
                            >
                              <span className="font-bold text-[#0E0D0C]">
                                {song.title}
                                {song.artists ? ` · ${song.artists}` : ""}
                              </span>
                              <span className="font-mono text-[0.68rem] text-[#4A423A]">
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
                      className="inline-flex items-center gap-1.5 border border-[#0E0D0C] bg-[#0E0D0C] px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#F3EFE7] hover:bg-white hover:text-[#0E0D0C]"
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
      <section id="s27-eras" className="bg-[#F3EFE7] px-4 py-14 text-[#0E0D0C] sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="border-b border-[#0E0D0C] pb-4">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-[#0E0D0C]/70">
              ACT IV-A · STEPPED PROGRESSION STRIP (JUMP TO CHAPTER)
            </span>
            <h2 className="mt-1 font-display text-3xl uppercase leading-none sm:text-5xl">
              Sixteen Years in Six Steps
            </h2>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
            {eras.map((era, idx) => {
              const active = era.order === scrollEraOrder;
              const heights = [
                "lg:min-h-[146px]",
                "lg:min-h-[168px]",
                "lg:min-h-[190px]",
                "lg:min-h-[212px]",
                "lg:min-h-[234px]",
                "lg:min-h-[256px]",
              ];
              return (
                <a
                  key={era.slug}
                  href={`#s27-era-${era.slug}`}
                  className={`flex flex-col justify-between border border-[#0E0D0C] transition-colors ${heights[idx] ?? ""} ${
                    active ? "bg-[#0E0D0C] text-[#F3EFE7]" : "bg-white text-[#0E0D0C] hover:bg-[#E9E2D3]"
                  }`}
                >
                  <div>
                    <div className={`h-2 w-full ${active ? spotBarClass : "bg-[#0E0D0C]/20"}`} />
                    <div className="flex items-center justify-between px-3 pt-2.5 font-mono text-[0.65rem] opacity-75">
                      <span>0{era.order}</span>
                      <span>{era.trackCount} trk</span>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="font-mono text-[0.62rem] uppercase opacity-75">
                      {era.years}
                    </div>
                    <div className="mt-1 font-display text-xl uppercase leading-tight">
                      {era.title}
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-[#F3EFE7]/20 bg-[#0E0D0C] px-4 py-16 text-[#F3EFE7] sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-24">
                <span className={`font-mono text-[0.7rem] uppercase tracking-[0.2em] ${spotTextOnDarkClass}`}>
                  ACT IV-B · SCROLL-SYNCED MONOGRAPH
                </span>
                <div className="mt-3 flex items-baseline gap-4">
                  <span className="font-display text-7xl leading-none text-[#F3EFE7] sm:text-8xl">
                    0{scrollEra?.order ?? 1}
                  </span>
                  <span className="font-mono text-xs uppercase text-[#F3EFE7]/55">
                    / 0{eras.length} · {scrollEra?.years}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-4xl uppercase leading-none text-[#F3EFE7]">
                  {scrollEra?.title}
                </h3>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[#F3EFE7]/75">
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

            <div className="space-y-8 lg:col-span-7">
              {eras.map((era) => (
                <article
                  key={era.slug}
                  id={`s27-era-${era.slug}`}
                  data-era-plate
                  data-era-order={era.order}
                  className="border border-[#F3EFE7]/20 bg-[#151311] p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3EFE7]/15 pb-3 font-mono text-[0.68rem] uppercase tracking-widest">
                    <span className={spotTextOnDarkClass}>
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
                      <h4 className="font-display text-3xl uppercase leading-none text-[#F3EFE7]">
                        {era.title}
                      </h4>
                      <p className="mt-3 text-sm leading-relaxed text-[#F3EFE7]/80">
                        {era.firstMomentBody}
                      </p>
                      <blockquote className={`mt-4 border-l-2 pl-3 text-xs italic text-[#F3EFE7]/65 ${spotBorderClass}`}>
                        &ldquo;{era.pullQuote}&rdquo;
                      </blockquote>
                      <div className="mt-5">
                        <Link
                          href={`/eras/${era.slug}`}
                          className="inline-flex items-center gap-1.5 border border-[#F3EFE7]/35 px-3.5 py-1.5 font-mono text-[0.7rem] font-bold uppercase tracking-wider text-[#F3EFE7] transition-colors hover:border-[#F3EFE7] hover:bg-[#F3EFE7] hover:text-[#0E0D0C]"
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
      {/* ACT V: ORTHOGONAL DYNASTY SCHEMATIC + SOUND/LINGO BROADSHEET       */}
      {/* ------------------------------------------------------------------ */}
      <section
        id="s27-dynasty"
        className="bg-[#F3EFE7] px-4 py-16 text-[#0E0D0C] sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl space-y-16">
          {/* Part A: Orthogonal Dynasty Schematic (from 07) */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#0E0D0C] pb-5">
              <div>
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-[#0E0D0C]/70">
                  ACT V-A · ORTHOGONAL DYNASTY SCHEMATIC (graph.json)
                </span>
                <h2 className="mt-1 font-display text-4xl uppercase leading-none sm:text-5xl">
                  YBNL Dynasty &amp; Distribution Map
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter diagram edges">
                {(
                  [
                    { id: "all", label: `All Edges (${diagram.edges.length})` },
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
                    className={`min-h-9 border border-[#0E0D0C] px-2.5 py-1 font-mono text-[0.7rem] font-bold uppercase ${
                      edgeFilter === f.id
                        ? "bg-[#0E0D0C] text-[#F3EFE7]"
                        : "bg-white text-[#0E0D0C] hover:bg-[#E9E2D3]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative mt-6 hidden border border-[#0E0D0C] bg-white md:block">
              <div className="relative aspect-[960/470] w-full">
                <svg
                  viewBox="0 0 960 470"
                  className="h-full w-full"
                  role="img"
                  aria-label="Orthogonal lineage schematic showing connections from ID Cabasa, Dagrin, Yoruba street rap, Empire, and Eskeez through Olamide to YBNL signings and peers"
                >
                  <defs>
                    <marker
                      id="s27-arrow-ink"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0E0D0C" />
                    </marker>
                    <marker
                      id="s27-arrow-spot"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill={spotFill} />
                    </marker>
                  </defs>

                  {[
                    { x: 44, w: 148, title: "01 · ROOTS & INFRA" },
                    { x: 282, w: 148, title: "02 · ANCHOR HUB" },
                    { x: 524, w: 148, title: "03 · YBNL ROSTER" },
                    { x: 768, w: 148, title: "04 · PEERS & BEATS" },
                  ].map((col) => (
                    <g key={col.title}>
                      <rect
                        x={col.x}
                        y={24}
                        width={col.w}
                        height={26}
                        fill="#F3EFE7"
                        stroke="#0E0D0C"
                        strokeWidth="1"
                      />
                      <text
                        x={col.x + col.w / 2}
                        y={41}
                        textAnchor="middle"
                        fontFamily="monospace"
                        fontSize="9.5"
                        fontWeight="700"
                        fill="#0E0D0C"
                      >
                        {col.title}
                      </text>
                    </g>
                  ))}

                  {diagram.edges.map((edge) => {
                    const { d, labelX, labelY, isReachRail } = buildOrthogonalPath(edge);
                    if (!d) return null;
                    const matchesFilter =
                      edgeFilter === "all" || classifyEdge(edge) === edgeFilter;
                    const touchesSelected =
                      edge.from === selectedNodeId || edge.to === selectedNodeId;
                    const highlighted = matchesFilter && touchesSelected;

                    return (
                      <g
                        key={`${edge.from}->${edge.to}`}
                        opacity={highlighted ? 1 : matchesFilter ? 0.42 : 0.14}
                      >
                        <path
                          d={d}
                          fill="none"
                          stroke={highlighted ? spotFill : "#0E0D0C"}
                          strokeWidth={highlighted ? 2.2 : 1.15}
                          strokeDasharray={isReachRail ? "5 4" : undefined}
                          markerEnd={
                            highlighted ? "url(#s27-arrow-spot)" : "url(#s27-arrow-ink)"
                          }
                        />
                        {highlighted && (
                          <g>
                            <rect
                              x={labelX - 36}
                              y={labelY - 9}
                              width="72"
                              height="18"
                              fill="#0E0D0C"
                            />
                            <text
                              x={labelX}
                              y={labelY + 3.5}
                              textAnchor="middle"
                              fontFamily="monospace"
                              fontSize="8.5"
                              fontWeight="700"
                              fill="#F3EFE7"
                            >
                              {edge.label}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}
                </svg>

                {diagram.nodes.map((node) => {
                  const coord = DIAGRAM_COORDS[node.id];
                  if (!coord) return null;
                  const isSelected = node.id === selectedNodeId;
                  const isConnected = diagram.edges.some(
                    (e) =>
                      (e.from === selectedNodeId && e.to === node.id) ||
                      (e.to === selectedNodeId && e.from === node.id),
                  );
                  const subLabel = node.signedYear
                    ? `${node.signedYear}${node.departedYear ? `–${node.departedYear}` : node.alumni ? " · alum" : "+"}`
                    : node.role;

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      aria-pressed={isSelected}
                      style={{
                        left: `${(coord.x / 960) * 100}%`,
                        top: `${(coord.y / 470) * 100}%`,
                        width: `${(NODE_W / 960) * 100}%`,
                        height: `${(NODE_H / 470) * 100}%`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col justify-center border px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E0D0C] ${
                        isSelected
                          ? `${spotBgClass} border-[#0E0D0C] font-bold`
                          : isConnected
                            ? "border-[#0E0D0C] bg-[#F3EFE7] text-[#0E0D0C]"
                            : "border-[#0E0D0C]/40 bg-[#F3EFE7]/85 text-[#4A423A] hover:border-[#0E0D0C] hover:text-[#0E0D0C]"
                      }`}
                    >
                      <span className="truncate text-[11px] font-bold leading-tight">
                        {node.name}
                      </span>
                      <span className="truncate font-mono text-[9px] uppercase opacity-80">
                        {subLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 md:hidden">
              {diagram.nodes.map((node) => {
                const isSelected = node.id === selectedNodeId;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    aria-pressed={isSelected}
                    className={`min-h-11 border px-3 py-2 text-left ${
                      isSelected
                        ? `${spotBgClass} border-[#0E0D0C]`
                        : "border-[#0E0D0C]/35 bg-white text-[#0E0D0C]"
                    }`}
                  >
                    <span className="block text-xs font-bold">{node.name}</span>
                    <span className="block font-mono text-[0.65rem] uppercase opacity-75">
                      {node.role}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedDiagramNode && (
              <div
                aria-live="polite"
                className="mt-4 grid gap-4 border border-[#0E0D0C] bg-white p-5 lg:grid-cols-12"
              >
                <div className="lg:col-span-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 font-mono text-[0.68rem] font-bold uppercase ${spotBgClass}`}>
                      {selectedDiagramNode.role}
                    </span>
                    {selectedDiagramNode.signedYear && (
                      <span className="border border-[#0E0D0C]/30 bg-[#F3EFE7] px-2 py-0.5 font-mono text-[0.68rem] uppercase text-[#0E0D0C]">
                        YBNL {selectedDiagramNode.signedYear}
                        {selectedDiagramNode.departedYear
                          ? `–${selectedDiagramNode.departedYear}`
                          : selectedDiagramNode.alumni
                            ? " (Alumni)"
                            : "–present"}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-2xl uppercase text-[#0E0D0C]">
                    {selectedDiagramNode.name}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#0E0D0C]">
                    {selectedDiagramNode.blurb}
                  </p>
                </div>

                <div className="border-t border-[#0E0D0C]/20 pt-4 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                  <div className="font-mono text-[0.68rem] font-bold uppercase tracking-widest text-[#4A423A]">
                    Verified Edges ({connectedEdgesForSelected.length})
                  </div>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {connectedEdgesForSelected.map((edge) => (
                      <li
                        key={`${edge.from}-${edge.to}-${edge.label}`}
                        className="border border-[#0E0D0C]/30 bg-[#F3EFE7] px-2.5 py-1 font-mono text-[0.7rem] text-[#0E0D0C]"
                      >
                        {nodeNameMap.get(edge.from) ?? edge.from} —[{edge.label}]→{" "}
                        {nodeNameMap.get(edge.to) ?? edge.to}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4">
                    <Link
                      href="/influence"
                      className="inline-flex items-center gap-1.5 border border-[#0E0D0C] bg-[#0E0D0C] px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#F3EFE7] hover:bg-[#F3EFE7] hover:text-[#0E0D0C]"
                    >
                      <span>Full {stats.influenceNodes}-Node Influence Map</span>
                      <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Part B: Sound & Living Yoruba Broadsheet (from 08) */}
          <div className="grid gap-10 border-t border-[#0E0D0C] pt-12 lg:grid-cols-12">
            <div className="lg:col-span-6 lg:border-r lg:border-[#0E0D0C]/25 lg:pr-10">
              <div className="flex items-baseline justify-between border-b border-[#0E0D0C] pb-4">
                <div>
                  <span className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-[#0E0D0C]/70">
                    ACT V-B · LATEST DISPATCHES
                  </span>
                  <h3 className="mt-1 font-display text-3xl uppercase leading-none sm:text-4xl">
                    Catalogue Index
                  </h3>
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
                        <p className="truncate text-sm font-bold">{song.title}</p>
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
                  Spotify {embedMetrics.spotifyCount} · YouTube {embedMetrics.youtubeCount}
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-2">
              <div className="flex items-baseline justify-between border-b border-[#0E0D0C] pb-4">
                <div>
                  <span className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-[#0E0D0C]/70">
                    ACT V-C · YORÙBÁ TYPE SPECIMEN
                  </span>
                  <h3 className="mt-1 font-display text-3xl uppercase leading-none sm:text-4xl">
                    Street Lingo Foundry
                  </h3>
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
                <div aria-live="polite" className="mt-5 border border-[#0E0D0C] bg-white p-6">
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
                      className={`inline-flex items-center gap-1.5 border border-[#0E0D0C] px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider ${spotBgClass}`}
                    >
                      <span>Open Lexicon</span>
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
      <section className="border-t border-[#F3EFE7]/20 bg-[#0E0D0C] px-4 py-16 text-[#F3EFE7] sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-xs uppercase tracking-[0.2em] text-[#F3EFE7]/70">
            <span>BARIGA, LAGOS · 6.5355°N</span>
            <span className="hidden flex-1 border-b border-dashed border-[#F3EFE7]/30 sm:block" />
            <span className={spotTextOnDarkClass}>5,003 KM · HEADLINE ROUTE</span>
            <span className="hidden flex-1 border-b border-dashed border-[#F3EFE7]/30 sm:block" />
            <span>THE O2, LONDON · 51.5030°N</span>
          </div>

          <div className="mt-10 grid gap-8 border-y border-[#F3EFE7]/20 py-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className={`font-mono text-xs uppercase tracking-[0.2em] ${spotTextOnDarkClass}`}>
                NEXT LANDMARK DATE
              </span>
              <div className="mt-2 font-display text-[clamp(3.25rem,9vw,7.5rem)] leading-[0.88] text-[#F3EFE7]">
                25 · 03 · 2027
              </div>
            </div>
            <div className="space-y-3 lg:col-span-5 lg:border-l lg:border-[#F3EFE7]/20 lg:pl-8">
              <div className={`font-mono text-xs uppercase tracking-widest ${spotTextOnDarkClass}`}>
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
