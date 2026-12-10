"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  ArrowRight,
  ArrowsOutSimple,
  Cpu,
  Lock,
  LockOpen,
  Minus,
  Plus,
  ShieldWarning,
} from "@phosphor-icons/react";
import { OV_ICON_WEIGHT } from "@/lib/icons";

export interface LabEraSummary {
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
}

export interface LabEmbedMetrics {
  spotifyCount: number;
  youtubeCount: number;
  audiomackCount: number;
  multiProviderCount: number;
  playableCount: number;
  totalSongs: number;
  albumTrackCount: number;
  catalogEntryCount: number;
}

export interface LabTierSample {
  id: string;
  title: string;
  year: number;
  artists?: string;
  type: string;
}

export interface LabVerificationTier {
  count: number;
  pct: number;
  samples: LabTierSample[];
}

export interface LabVerificationTiers {
  verified: LabVerificationTier;
  documented: LabVerificationTier;
  lore: LabVerificationTier;
}

export interface LabDiagramNode {
  id: string;
  name: string;
  role: string;
  blurb: string;
  signedYear?: number;
  departedYear?: number;
  alumni?: boolean;
  eraSlug?: string;
}

export interface LabDiagramEdge {
  from: string;
  to: string;
  label: string;
}

export interface LabStats {
  totalEras: number;
  totalAlbums: number;
  totalSongs: number;
  verifiedSongs: number;
  influenceNodes: number;
  influenceEdges: number;
}

export interface MonochromeAnatomyLabProps {
  eras: LabEraSummary[];
  stats: LabStats;
  embedMetrics: LabEmbedMetrics;
  verificationTiers: LabVerificationTiers;
  diagram: {
    nodes: LabDiagramNode[];
    edges: LabDiagramEdge[];
  };
}

type AccentMode = "danfo" | "oxide";
type UnitId = "relay" | "rack" | "filter";
type TakedownMode = "none" | "block-spotify" | "block-all";
type TierKey = "all" | "verified" | "documented" | "lore";
type EdgeFilter = "all" | "origins" | "signings" | "peers";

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

/** Fixed orthogonal coordinates inside SVG viewBox 0..960 x 0..470. */
const DIAGRAM_COORDS: Record<string, { x: number; y: number; col: 1 | 2 | 3 | 4 }> = {
  // Col 1: Origins & Infrastructure
  "id-cabasa": { x: 118, y: 112, col: 1 },
  dagrin: { x: 118, y: 184, col: 1 },
  "yoruba-street": { x: 118, y: 256, col: 1 },
  empire: { x: 118, y: 328, col: 1 },
  eskeez: { x: 118, y: 400, col: 1 },
  // Col 2: Anchor Hub
  olamide: { x: 356, y: 256, col: 2 },
  // Col 3: YBNL Signed Waves
  "lil-kesh": { x: 598, y: 112, col: 3 },
  "adekunle-gold": { x: 598, y: 184, col: 3 },
  "temmie-ovwasa": { x: 598, y: 256, col: 3 },
  fireboy: { x: 598, y: 328, col: 3 },
  asake: { x: 598, y: 400, col: 3 },
  // Col 4: Producers & Peers
  pheelz: { x: 842, y: 112, col: 4 },
  "young-jonn": { x: 842, y: 184, col: 4 },
  wizkid: { x: 842, y: 256, col: 4 },
  phyno: { x: 842, y: 328, col: 4 },
  zlatan: { x: 842, y: 400, col: 4 },
};

const NODE_W = 148;
const NODE_H = 38;

function classifyEdge(edge: LabDiagramEdge): Exclude<EdgeFilter, "all"> {
  if (
    edge.to === "olamide" ||
    edge.from === "empire" ||
    edge.label === "signed" && edge.from === "id-cabasa"
  ) {
    return "origins";
  }
  if (edge.label === "signed" && edge.from === "olamide") {
    return "signings";
  }
  return "peers";
}

function buildOrthogonalPath(edge: LabDiagramEdge): {
  d: string;
  labelX: number;
  labelY: number;
  isReachRail: boolean;
} {
  const from = DIAGRAM_COORDS[edge.from];
  const to = DIAGRAM_COORDS[edge.to];
  if (!from || !to) return { d: "", labelX: 0, labelY: 0, isReachRail: false };

  // Special top/bottom rail for empire -> fireboy (skips over Col 2 cleanly)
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

  // Olamide -> Col 4 routes cleanly below/above Col 3 via horizontal bypass channels
  if (from.col === 2 && to.col === 4) {
    const startX = from.x + NODE_W / 2;
    const endX = to.x - NODE_W / 2;
    const laneOffset = to.y <= 184 ? 64 : to.y === 256 ? 220 : 428;
    const startY = to.y <= 184 ? from.y - 10 : to.y === 256 ? from.y : from.y + 10;
    const channelX1 = 468;
    const channelX2 = 720;
    if (to.y === 256) {
      // Mid-lane between Temmie (256) and Adekunle (184)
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

export default function MonochromeAnatomyLab({
  eras,
  stats,
  embedMetrics,
  verificationTiers,
  diagram,
}: MonochromeAnatomyLabProps) {
  const [accentMode, setAccentMode] = useState<AccentMode>("danfo");
  const [activeUnit, setActiveUnit] = useState<UnitId>("relay");
  const [exploded, setExploded] = useState(false);

  // Unit 01 state (real resolveEmbed simulation)
  const [consentGranted, setConsentGranted] = useState(true);
  const [takedownMode, setTakedownMode] = useState<TakedownMode>("none");

  // Unit 02 state (6-era cartridge rack)
  const [selectedEraSlug, setSelectedEraSlug] = useState<string>(
    eras[eras.length - 1]?.slug ?? "legacy",
  );

  // Unit 03 state (3-tier verification ladder)
  const [selectedTier, setSelectedTier] = useState<TierKey>("verified");

  // Section 02 & 03 state
  const [expandedEraSlug, setExpandedEraSlug] = useState<string>(
    eras[0]?.slug ?? "the-upstart",
  );
  const [selectedStepSlug, setSelectedStepSlug] = useState<string>(
    eras[eras.length - 1]?.slug ?? "legacy",
  );

  // Section 04 state (orthogonal dynasty schematic)
  const [edgeFilter, setEdgeFilter] = useState<EdgeFilter>("all");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("olamide");

  const stageRef = useRef<HTMLDivElement>(null);
  const headingId = useId();

  const spotFill = accentMode === "danfo" ? "#F5B301" : "#C8451B";
  const spotTint = accentMode === "danfo" ? "#FBE29A" : "#F2D3C5";
  const spotBgClass = accentMode === "danfo" ? "bg-danfo text-ink" : "bg-oxide text-paper";
  const spotBarClass = accentMode === "danfo" ? "bg-danfo" : "bg-oxide";
  const spotOnInkTextClass = accentMode === "danfo" ? "text-danfo" : "text-oxide";
  const spotBorderClass = accentMode === "danfo" ? "border-danfo" : "border-oxide";

  // Derived Unit 01 relay outcome matching src/lib/embeds.ts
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

  const maxEraTrackCount = Math.max(1, ...eras.map((e) => e.trackCount));
  const activeRackEra =
    eras.find((e) => e.slug === selectedEraSlug) ?? eras[eras.length - 1];

  const activeTierData =
    selectedTier === "all" ? null : verificationTiers[selectedTier];

  // GSAP state-driven animations (strictly honoring prefers-reduced-motion)
  useEffect(() => {
    const rootEl = stageRef.current;
    if (!rootEl) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      const applyState = (duration: number) => {
        const ease = "power3.out";

        // Unit 01: Consent latch, Exploded layers, & Failover relay arm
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

        // Unit 02: 6-Era Cartridge Rack
        eras.forEach((era, idx) => {
          const isSelected = era.slug === selectedEraSlug;
          gsap.to(`[data-iso='era-cart-${idx}']`, {
            x: exploded ? idx * 8 : isSelected ? 22 : 0,
            y: exploded ? idx * 4 - 8 : isSelected ? 11 : 0,
            duration,
            ease,
          });
        });

        // Unit 03: 3-Tier Confidence Filter Rings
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
    }, rootEl);

    return () => ctx.revert();
  }, [activeUnit, activeChannel, consentGranted, exploded, selectedEraSlug, selectedTier, eras]);

  const selectedStepEra =
    eras.find((e) => e.slug === selectedStepSlug) ?? eras[eras.length - 1];

  const selectedDiagramNode =
    diagram.nodes.find((n) => n.id === selectedNodeId) ?? diagram.nodes[0];

  const connectedEdgesForSelected = diagram.edges.filter(
    (e) => e.from === selectedNodeId || e.to === selectedNodeId,
  );
  const nodeNameMap = new Map(diagram.nodes.map((n) => [n.id, n.name]));

  const currentUnitMeta =
    UNIT_TABS.find((u) => u.id === activeUnit) ?? UNIT_TABS[0];

  return (
    <div className="space-y-12">
      {/* ------------------------------------------------------------------ */}
      {/* 1. MONOCHROME STUDIO MASTHEAD                                      */}
      {/* ------------------------------------------------------------------ */}
      <section
        aria-labelledby={headingId}
        className="border-2 border-ink bg-ink text-paper shadow-paste"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-paper/20 px-5 py-3 font-mono text-[0.7rem] uppercase tracking-widest">
          <div className="flex items-center gap-3">
            <span className={`px-2 py-0.5 font-bold ${spotBgClass}`}>
              PROTOTYPE 07
            </span>
            <span className="text-ink-muted">
              TRUTH-FIRST ANATOMY × ORTHOGONAL DYNASTY SCHEMATIC
            </span>
          </div>

          <div className="flex items-center gap-2" role="group" aria-label="Spot accent mode">
            <span className="hidden text-ink-muted sm:inline">Spot Accent:</span>
            <button
              type="button"
              onClick={() => setAccentMode("danfo")}
              aria-pressed={accentMode === "danfo"}
              className={`min-h-9 border px-3 py-1 text-[0.68rem] font-bold uppercase tracking-wider transition-colors ${
                accentMode === "danfo"
                  ? "border-danfo bg-danfo text-ink"
                  : "border-paper/30 bg-transparent text-paper hover:border-paper"
              }`}
            >
              Danfo #F5B301
            </button>
            <button
              type="button"
              onClick={() => setAccentMode("oxide")}
              aria-pressed={accentMode === "oxide"}
              className={`min-h-9 border px-3 py-1 text-[0.68rem] font-bold uppercase tracking-wider transition-colors ${
                accentMode === "oxide"
                  ? "border-oxide bg-oxide text-paper"
                  : "border-paper/30 bg-transparent text-paper hover:border-paper"
              }`}
            >
              Oxide #C8451B
            </button>
          </div>
        </div>

        <div className="grid gap-8 px-5 py-10 sm:px-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              BARIGA, LAGOS · DATA-BOUND SCHEMATICS · ZERO DECORATIVE FILLER
            </p>
            <h2
              id={headingId}
              className="mt-3 font-display text-display-xl uppercase leading-[0.9] tracking-tight text-paper"
            >
              MONOCHROME{" "}
              <span className={spotOnInkTextClass}>ANATOMY</span>
            </h2>
          </div>

          <div className="lg:col-span-4 lg:border-l lg:border-paper/20 lg:pl-6">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                Archive Folio
              </span>
              <span className="font-display text-3xl text-paper">
                07<span className="text-xl text-ink-muted">/07</span>
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-paper/80">
              Every isometric machine and orthogonal connector maps 1:1 to real
              OlamideVerse mechanics: embed failover, 6-era track volume, verification
              tiers, and live{" "}
              <code className="text-paper">influence/graph.json</code> edges.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 border-t border-paper/20 sm:grid-cols-4">
          {[
            { label: "Era Chapters", value: String(stats.totalEras).padStart(2, "0") },
            {
              label: "Discography",
              value: `${stats.totalAlbums} releases · ${embedMetrics.albumTrackCount} cuts`,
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
              className={`px-5 py-4 ${idx > 0 ? "border-t border-paper/20 sm:border-t-0 sm:border-l" : ""}`}
            >
              <dt className="font-mono text-[0.65rem] uppercase tracking-widest text-ink-muted">
                {metric.label}
              </dt>
              <dd className="mt-1 font-display text-xl uppercase tracking-wide text-paper">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 2. TRUTH-FIRST ISOMETRIC ANATOMY WORKBENCH                         */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="anatomy-workbench-heading" className="border-2 border-ink bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-ink bg-paper px-5 py-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-widest text-ink-soft">
              <Cpu weight={OV_ICON_WEIGHT} className="h-4 w-4 text-ink" />
              <span>Section 01 · Truth-First Isometric Models</span>
            </div>
            <h3
              id="anatomy-workbench-heading"
              className="mt-1 font-display text-display-md uppercase leading-none text-ink"
            >
              {currentUnitMeta.code}: {currentUnitMeta.title}
            </h3>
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
                  className={`min-h-10 border border-ink px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
                    selected
                      ? "bg-ink text-paper"
                      : "bg-white text-ink hover:bg-paper-dim"
                  }`}
                >
                  {tab.code}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid lg:grid-cols-12">
          {/* Left Stage */}
          <div
            ref={stageRef}
            className="flex flex-col justify-between border-b-2 border-ink bg-white p-5 lg:col-span-7 lg:border-b-0 lg:border-r-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/15 pb-3">
              <span className="font-mono text-[0.68rem] uppercase tracking-wider text-ink-soft">
                {currentUnitMeta.subtitle}
              </span>
              <button
                type="button"
                onClick={() => setExploded((v) => !v)}
                aria-pressed={exploded}
                className={`inline-flex min-h-10 items-center gap-1.5 border border-ink px-3 py-1 text-xs font-bold uppercase tracking-wider transition-colors ${
                  exploded ? "bg-ink text-paper" : "bg-white text-ink hover:bg-paper-dim"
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
                  "radial-gradient(rgba(24,20,16,0.13) 1px, transparent 1px)",
                backgroundSize: "16px 16px",
              }}
            >
              {/* UNIT 01: EMBED GATE & TAKEDOWN RELAY */}
              {activeUnit === "relay" && (
                <svg
                  viewBox="0 0 480 350"
                  className="mx-auto w-full max-w-[520px]"
                  role="img"
                  aria-label={`Embed gate and takedown relay schematic currently showing ${relayStatusMeta.badge}`}
                >
                  {/* Layer 3: Zero-Hosting Disk Base */}
                  <g data-iso="relay-base">
                    <polygon
                      points="240,318 392,242 240,166 88,242"
                      fill="#181410"
                      opacity="0.14"
                    />
                    <polygon
                      points="240,304 388,230 388,202 240,276"
                      fill="#E9E2D3"
                      stroke="#181410"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="240,304 92,230 92,202 240,276"
                      fill="#F4EFE6"
                      stroke="#181410"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="240,276 388,202 240,128 92,202"
                      fill="#2B2621"
                      stroke="#181410"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <text
                      x="114"
                      y="256"
                      fontFamily="monospace"
                      fontSize="9"
                      fontWeight="700"
                      fill="#181410"
                    >
                      ZERO HOSTED AUDIO · EMBED RELAY
                    </text>

                    {/* Real Provider Input Bus Bars on left slope */}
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
                                  : "#F4EFE6"
                            }
                            stroke="#181410"
                            strokeWidth="1.6"
                            strokeLinejoin="round"
                          />
                          <text
                            x="156"
                            y={yBase + 2}
                            fontFamily="monospace"
                            fontSize="8.5"
                            fontWeight="700"
                            fill={bus.blocked && !bus.active ? "#B8AFA2" : "#181410"}
                          >
                            {bus.label}
                          </text>
                        </g>
                      );
                    })}

                    {/* Failover Relay Pivot Arm */}
                    <g data-iso="relay-arm">
                      <line
                        x1="238"
                        y1="186"
                        x2="314"
                        y2="186"
                        stroke={
                          activeChannel === "removed"
                            ? "#C8451B"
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
                        stroke="#181410"
                        strokeWidth="2"
                      />
                      <circle cx="238" cy="186" r="4" fill="#181410" />
                    </g>

                    {/* Output Terminal Pad on right */}
                    <polygon
                      points="286,214 344,185 362,194 304,223"
                      fill={
                        activeChannel === "removed"
                          ? "#C8451B"
                          : activeChannel === "locked"
                            ? "#4A423A"
                            : spotFill
                      }
                      stroke="#181410"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <text
                      x="260"
                      y="272"
                      fontFamily="monospace"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#181410"
                    >
                      OUT: {relayStatusMeta.badge}
                    </text>
                  </g>

                  {/* Layer 1: Upper Consent Chassis & Rocker Latch */}
                  <g data-iso="relay-top">
                    <polygon
                      points="240,148 388,74 388,124 240,198"
                      fill="#E9E2D3"
                      stroke="#181410"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="240,148 92,74 92,124 240,198"
                      fill="#F4EFE6"
                      stroke="#181410"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="240,28 388,102 240,176 92,102"
                      fill="#FFFFFF"
                      stroke="#181410"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />

                    {/* Consent Status LED on front-left */}
                    <polygon
                      points="126,118 174,142 174,151 126,127"
                      fill={consentGranted ? spotFill : "#B8AFA2"}
                      stroke="#181410"
                      strokeWidth="1.6"
                    />

                    {/* Rocker Switch Housing */}
                    <polygon
                      points="240,60 288,84 240,108 192,84"
                      fill="#E9E2D3"
                      stroke="#181410"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <g data-iso="relay-switch">
                      <polygon
                        points="240,54 274,71 240,88 206,71"
                        fill={consentGranted ? spotFill : "#B8AFA2"}
                        stroke="#181410"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <text
                        x="218"
                        y="74"
                        fontFamily="monospace"
                        fontSize="8.5"
                        fontWeight="700"
                        fill="#181410"
                      >
                        {consentGranted ? "CONSENT ON" : "LOCKED"}
                      </text>
                    </g>

                    {/* Telemetry label on top right */}
                    <text
                      x="266"
                      y="112"
                      fontFamily="monospace"
                      fontSize="8.5"
                      fontWeight="700"
                      fill="#181410"
                    >
                      {embedMetrics.multiProviderCount} MULTI-PROVIDER
                    </text>
                  </g>
                </svg>
              )}

              {/* UNIT 02: SIX-ERA DISCOGRAPHY CARTRIDGE RACK */}
              {activeUnit === "rack" && (
                <svg
                  viewBox="0 0 480 350"
                  className="mx-auto w-full max-w-[520px]"
                  role="img"
                  aria-label="Isometric six-era discography cartridge rack with proportional album track bars"
                >
                  {/* Rack Housing Base */}
                  <polygon
                    points="232,318 408,230 232,142 56,230"
                    fill="#181410"
                    opacity="0.14"
                  />
                  {/* Left chassis face */}
                  <polygon
                    points="178,196 68,141 68,238 178,293"
                    fill="#F4EFE6"
                    stroke="#181410"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  {/* Right slotted bay face */}
                  <polygon
                    points="178,196 364,103 364,200 178,293"
                    fill="#E9E2D3"
                    stroke="#181410"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  {/* Top telemetry deck */}
                  <polygon
                    points="254,50 364,103 178,196 68,141"
                    fill="#FFFFFF"
                    stroke="#181410"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />

                  <text
                    x="80"
                    y="236"
                    fontFamily="monospace"
                    fontSize="8.5"
                    fontWeight="700"
                    fill="#181410"
                  >
                    16 RELEASES · {embedMetrics.albumTrackCount} TRACKS
                  </text>

                  {/* Proportional Isometric Track Volume Bars on top deck */}
                  {eras.map((era, idx) => {
                    const isSelected = era.slug === selectedEraSlug;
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
                          stroke="#181410"
                          strokeWidth="1.5"
                        />
                        <text
                          x={bx + 1}
                          y={by - barHeight - 4}
                          fontFamily="monospace"
                          fontSize="8"
                          fontWeight="700"
                          fill="#181410"
                        >
                          {era.trackCount}
                        </text>
                      </g>
                    );
                  })}

                  {/* Six Labeled Era Cartridges sliding from right bay */}
                  {eras.map((era, idx) => {
                    const isSelected = era.slug === selectedEraSlug;
                    const cx = 198 + idx * 27;
                    const cy = 200 - idx * 13.5;
                    return (
                      <g key={era.slug} data-iso={`era-cart-${idx}`}>
                        <polygon
                          points={`${cx},${cy} ${cx + 22},${cy - 11} ${cx + 22},${cy + 58} ${cx},${cy + 69}`}
                          fill={isSelected ? spotFill : "#FFFFFF"}
                          stroke="#181410"
                          strokeWidth="1.7"
                          strokeLinejoin="round"
                        />
                        <polygon
                          points={`${cx},${cy} ${cx + 22},${cy - 11} ${cx + 4},${cy - 20} ${cx - 18},${cy - 9}`}
                          fill={isSelected ? spotTint : "#E9E2D3"}
                          stroke="#181410"
                          strokeWidth="1.7"
                          strokeLinejoin="round"
                        />
                        <polygon
                          points={`${cx},${cy} ${cx - 18},${cy - 9} ${cx - 18},${cy + 60} ${cx},${cy + 69}`}
                          fill={isSelected ? spotFill : "#F4EFE6"}
                          stroke="#181410"
                          strokeWidth="1.7"
                          strokeLinejoin="round"
                        />
                        <text
                          x={cx + 3}
                          y={cy + 24}
                          fontFamily="monospace"
                          fontSize="8.5"
                          fontWeight="700"
                          fill="#181410"
                        >
                          0{era.order}
                        </text>
                        <text
                          x={cx + 3}
                          y={cy + 36}
                          fontFamily="monospace"
                          fontSize="7"
                          fill="#181410"
                        >
                          {era.albumsCount}R
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}

              {/* UNIT 03: THREE-TIER CATALOGUE VERIFICATION FILTER */}
              {activeUnit === "filter" && (
                <svg
                  viewBox="0 0 480 350"
                  className="mx-auto w-full max-w-[520px]"
                  role="img"
                  aria-label={`Three-tier verification filter showing ${verificationTiers.verified.pct}% verified, ${verificationTiers.documented.pct}% documented, and ${verificationTiers.lore.pct}% lore`}
                >
                  {/* Base shadow */}
                  <ellipse cx="240" cy="306" rx="132" ry="38" fill="#181410" opacity="0.14" />

                  {/* TIER 3: LORE (Bottom Filter Drum) */}
                  <g data-iso="tier-lore">
                    <path
                      d="M 122 238 L 122 274 A 118 36 0 0 0 358 274 L 358 238"
                      fill={
                        selectedTier === "lore" || selectedTier === "all"
                          ? "#F4EFE6"
                          : "#E9E2D3"
                      }
                      stroke="#181410"
                      strokeWidth="1.8"
                    />
                    <ellipse
                      cx="240"
                      cy="238"
                      rx="118"
                      ry="36"
                      fill={selectedTier === "lore" ? spotTint : "#FFFFFF"}
                      stroke="#181410"
                      strokeWidth="1.8"
                    />
                    {/* Proportional Fill Bar on front arc */}
                    <rect
                      x="166"
                      y="272"
                      width="148"
                      height="10"
                      fill="#FFFFFF"
                      stroke="#181410"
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
                      fill="#181410"
                    >
                      T3 LORE · {verificationTiers.lore.count} ({verificationTiers.lore.pct}%)
                    </text>
                  </g>

                  {/* TIER 2: DOCUMENTED (Middle Filter Drum) */}
                  <g data-iso="tier-documented">
                    <path
                      d="M 134 170 L 134 206 A 106 32 0 0 0 346 206 L 346 170"
                      fill={
                        selectedTier === "documented" ? spotTint : "#E9E2D3"
                      }
                      stroke="#181410"
                      strokeWidth="1.8"
                    />
                    <ellipse
                      cx="240"
                      cy="170"
                      rx="106"
                      ry="32"
                      fill={selectedTier === "documented" ? spotFill : "#F4EFE6"}
                      stroke="#181410"
                      strokeWidth="1.8"
                    />
                    <rect
                      x="170"
                      y="202"
                      width="140"
                      height="10"
                      fill="#FFFFFF"
                      stroke="#181410"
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
                      fill="#181410"
                    >
                      T2 DOCUMENTED · {verificationTiers.documented.count} ({verificationTiers.documented.pct}%)
                    </text>
                  </g>

                  {/* TIER 1: VERIFIED (Top Primary Drum) */}
                  <g data-iso="tier-verified">
                    <path
                      d="M 146 98 L 146 136 A 94 28 0 0 0 334 136 L 334 98"
                      fill={
                        selectedTier === "verified" || selectedTier === "all"
                          ? spotFill
                          : "#FFFFFF"
                      }
                      stroke="#181410"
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
                      stroke="#181410"
                      strokeWidth="1.8"
                    />
                    {/* Inner Verified Core Aperture */}
                    <ellipse
                      cx="240"
                      cy="98"
                      rx="46"
                      ry="14"
                      fill="#181410"
                    />
                    <text
                      x="212"
                      y="101"
                      fontFamily="monospace"
                      fontSize="9"
                      fontWeight="700"
                      fill="#F4EFE6"
                    >
                      {verificationTiers.verified.pct}% PASS
                    </text>
                    <rect
                      x="176"
                      y="132"
                      width="128"
                      height="10"
                      fill="#FFFFFF"
                      stroke="#181410"
                      strokeWidth="1.4"
                    />
                    <rect
                      x="176"
                      y="132"
                      width={Math.max(8, Math.round((verificationTiers.verified.pct / 100) * 128))}
                      height="10"
                      fill="#181410"
                    />
                    <text
                      x="168"
                      y="156"
                      fontFamily="monospace"
                      fontSize="9"
                      fontWeight="700"
                      fill="#181410"
                    >
                      T1 VERIFIED · {verificationTiers.verified.count} ({verificationTiers.verified.pct}%)
                    </text>
                  </g>

                  {/* Vertical dimension rail */}
                  <line x1="66" y1="98" x2="66" y2="274" stroke="#181410" strokeWidth="1.2" strokeDasharray="3 3" />
                  <text x="20" y="186" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="#181410">
                    {embedMetrics.totalSongs} CUTS
                  </text>
                </svg>
              )}
            </div>

            {/* Unit-Specific Native Interactive Controls */}
            {activeUnit === "relay" && (
              <div className="flex flex-wrap items-center gap-2 border-t border-ink/15 pt-4">
                <button
                  type="button"
                  onClick={() => setConsentGranted((v) => !v)}
                  aria-pressed={consentGranted}
                  className={`inline-flex min-h-10 items-center gap-1.5 border border-ink px-3 py-1.5 text-xs font-bold uppercase tracking-wider ${
                    consentGranted ? spotBgClass : "bg-ink text-paper"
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
                    className={`inline-flex min-h-10 items-center gap-1 border border-ink px-3 py-1.5 font-mono text-xs font-bold uppercase ${
                      takedownMode === opt.id
                        ? "bg-ink text-paper"
                        : "bg-paper text-ink hover:bg-paper-dim"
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
              <div className="flex flex-wrap gap-1.5 border-t border-ink/15 pt-4">
                {eras.map((era) => {
                  const isSelected = era.slug === selectedEraSlug;
                  return (
                    <button
                      key={era.slug}
                      type="button"
                      onClick={() => setSelectedEraSlug(era.slug)}
                      aria-pressed={isSelected}
                      className={`min-h-10 border border-ink px-2.5 py-1 font-mono text-xs font-bold uppercase ${
                        isSelected
                          ? spotBgClass
                          : "bg-paper text-ink hover:bg-paper-dim"
                      }`}
                    >
                      0{era.order} · {era.title}
                    </button>
                  );
                })}
              </div>
            )}

            {activeUnit === "filter" && (
              <div className="flex flex-wrap gap-2 border-t border-ink/15 pt-4">
                {(["all", "verified", "documented", "lore"] as const).map((tier) => {
                  const isSelected = selectedTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setSelectedTier(tier)}
                      aria-pressed={isSelected}
                      className={`min-h-10 border border-ink px-3 py-1.5 font-mono text-xs font-bold uppercase ${
                        isSelected
                          ? spotBgClass
                          : "bg-paper text-ink hover:bg-paper-dim"
                      }`}
                    >
                      {tier === "all" ? "All Tiers" : tier}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Live Data Readout */}
          <div className="flex flex-col justify-between bg-paper p-6 lg:col-span-5">
            {activeUnit === "relay" && (
              <div aria-live="polite" className="space-y-4">
                <div className="flex items-center justify-between border-b border-ink/20 pb-3">
                  <span className={`px-2 py-0.5 font-mono text-xs font-bold uppercase ${spotBgClass}`}>
                    {relayStatusMeta.badge}
                  </span>
                  <span className="font-mono text-xs uppercase text-ink-soft">
                    src/lib/embeds.ts
                  </span>
                </div>
                <h4 className="font-display text-2xl uppercase text-ink">
                  Active Output: {relayStatusMeta.activeProvider}
                </h4>
                <p className="text-sm leading-relaxed text-ink">
                  {relayStatusMeta.output}
                </p>
                <dl className="grid grid-cols-2 gap-2 border-t border-ink/20 pt-4 font-mono text-xs">
                  <div className="border border-ink/25 bg-white p-3">
                    <dt className="text-[0.65rem] uppercase text-ink-soft">Playable Cuts</dt>
                    <dd className="mt-1 font-bold text-ink">
                      {embedMetrics.playableCount} / {embedMetrics.totalSongs}
                    </dd>
                  </div>
                  <div className="border border-ink/25 bg-white p-3">
                    <dt className="text-[0.65rem] uppercase text-ink-soft">Multi-Provider</dt>
                    <dd className="mt-1 font-bold text-ink">
                      {embedMetrics.multiProviderCount} with fallback
                    </dd>
                  </div>
                  <div className="border border-ink/25 bg-white p-3">
                    <dt className="text-[0.65rem] uppercase text-ink-soft">Spotify / YouTube</dt>
                    <dd className="mt-1 font-bold text-ink">
                      {embedMetrics.spotifyCount} / {embedMetrics.youtubeCount}
                    </dd>
                  </div>
                  <div className="border border-ink/25 bg-white p-3">
                    <dt className="text-[0.65rem] uppercase text-ink-soft">Hosted Audio</dt>
                    <dd className="mt-1 font-bold text-ink">0 files (embeds only)</dd>
                  </div>
                </dl>
                <div className="pt-2">
                  <Link
                    href="/songs"
                    className="inline-flex items-center gap-1.5 border border-ink bg-ink px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-paper hover:bg-white hover:text-ink"
                  >
                    <span>Test Live Player on /songs</span>
                    <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {activeUnit === "rack" && activeRackEra && (
              <div aria-live="polite" className="space-y-4">
                <div className="flex items-center justify-between border-b border-ink/20 pb-3">
                  <span className={`px-2 py-0.5 font-mono text-xs font-bold uppercase ${spotBgClass}`}>
                    CARTRIDGE 0{activeRackEra.order}
                  </span>
                  <span className="font-mono text-xs uppercase text-ink-soft">
                    {activeRackEra.years}
                  </span>
                </div>
                <h4 className="font-display text-3xl uppercase text-ink">
                  {activeRackEra.title}
                </h4>
                <p className="text-sm leading-relaxed text-ink">
                  {activeRackEra.thesis}
                </p>
                <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                  <div className="border border-ink/25 bg-white p-2.5">
                    <div className="text-[0.62rem] uppercase text-ink-soft">Releases</div>
                    <div className="mt-1 font-bold">{activeRackEra.albumsCount}</div>
                  </div>
                  <div className="border border-ink/25 bg-white p-2.5">
                    <div className="text-[0.62rem] uppercase text-ink-soft">Album Tracks</div>
                    <div className="mt-1 font-bold">{activeRackEra.trackCount}</div>
                  </div>
                  <div className="border border-ink/25 bg-white p-2.5">
                    <div className="text-[0.62rem] uppercase text-ink-soft">Beats</div>
                    <div className="mt-1 font-bold">{activeRackEra.momentsCount}</div>
                  </div>
                </div>
                <div className="border-t border-ink/20 pt-3">
                  <div className="font-mono text-[0.65rem] uppercase tracking-wider text-ink-soft">
                    Releases inside Cartridge 0{activeRackEra.order}
                  </div>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {activeRackEra.albumTitles.map((title) => (
                      <li
                        key={title}
                        className="border border-ink/30 bg-white px-2 py-1 font-mono text-[0.7rem] text-ink"
                      >
                        {title}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-2">
                  <Link
                    href={`/eras/${activeRackEra.slug}`}
                    className="inline-flex items-center gap-1.5 border border-ink bg-ink px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-paper hover:bg-white hover:text-ink"
                  >
                    <span>Open {activeRackEra.title} Chapter</span>
                    <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {activeUnit === "filter" && (
              <div aria-live="polite" className="space-y-4">
                <div className="flex items-center justify-between border-b border-ink/20 pb-3">
                  <span className={`px-2 py-0.5 font-mono text-xs font-bold uppercase ${spotBgClass}`}>
                    {selectedTier === "all"
                      ? "FULL LADDER"
                      : TIER_RULES[selectedTier].title}
                  </span>
                  <span className="font-mono text-xs uppercase text-ink-soft">
                    {activeTierData
                      ? `${activeTierData.count} cuts (${activeTierData.pct}%)`
                      : `${embedMetrics.totalSongs} total cuts`}
                  </span>
                </div>

                {selectedTier === "all" ? (
                  <div className="space-y-2">
                    {(["verified", "documented", "lore"] as const).map((tierKey) => (
                      <div key={tierKey} className="border border-ink/25 bg-white p-3">
                        <div className="flex items-center justify-between font-mono text-xs font-bold uppercase">
                          <span>{TIER_RULES[tierKey].title}</span>
                          <span>
                            {verificationTiers[tierKey].count} ({verificationTiers[tierKey].pct}%)
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-ink-soft">
                          {TIER_RULES[tierKey].rule}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <p className="text-sm leading-relaxed text-ink">
                      {TIER_RULES[selectedTier].rule}
                    </p>
                    <p className="border-l-4 border-ink pl-3 font-mono text-xs text-ink-soft">
                      {TIER_RULES[selectedTier].action}
                    </p>
                    <div className="border-t border-ink/20 pt-3">
                      <div className="font-mono text-[0.65rem] uppercase tracking-wider text-ink-soft">
                        Real Catalogue Samples ({selectedTier})
                      </div>
                      <ul className="mt-2 space-y-1.5">
                        {activeTierData?.samples.map((song) => (
                          <li
                            key={song.id}
                            className="flex items-center justify-between border border-ink/25 bg-white px-3 py-2 text-xs"
                          >
                            <span className="font-bold text-ink">
                              {song.title}
                              {song.artists ? ` · ${song.artists}` : ""}
                            </span>
                            <span className="font-mono text-[0.68rem] text-ink-soft">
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
                    className="inline-flex items-center gap-1.5 border border-ink bg-ink px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-paper hover:bg-white hover:text-ink"
                  >
                    <span>Explore All {embedMetrics.totalSongs} Songs</span>
                    <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 3. NUMBERED MONOCHROME ERA ACCORDION                               */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="era-accordion-heading" className="border-2 border-ink bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-6">
          <div>
            <span className="font-mono text-[0.7rem] uppercase tracking-widest text-ink-soft">
              Section 02 · Editorial Index (Condensed Accordion Pattern)
            </span>
            <h3
              id="era-accordion-heading"
              className="mt-2 font-display text-display-lg uppercase leading-none text-ink"
            >
              SIX <span className={`px-2 ${spotBgClass}`}>CHAPTERS</span>
            </h3>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-ink-soft">
            Numbered disclosure rows backed by live era records—native{" "}
            <code>&lt;button aria-expanded&gt;</code> toggles with 1px hairline rules.
          </p>
        </div>

        <div className="divide-y divide-ink/20">
          {eras.map((era) => {
            const num = String(era.order).padStart(2, "0");
            const isOpen = expandedEraSlug === era.slug;
            const panelId = `era-panel-${era.slug}`;
            return (
              <div key={era.slug}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() =>
                    setExpandedEraSlug((cur) => (cur === era.slug ? "" : era.slug))
                  }
                  className="flex min-h-14 w-full items-center justify-between gap-4 px-2 py-4 text-left transition-colors hover:bg-paper/60"
                >
                  <div className="flex items-baseline gap-4 sm:gap-8">
                    <span className="font-mono text-xs font-bold text-ink-soft">
                      {num}
                    </span>
                    <span className="font-display text-2xl uppercase tracking-tight text-ink sm:text-3xl">
                      {era.title}
                    </span>
                    <span className="hidden font-mono text-xs text-ink-soft sm:inline">
                      {era.years}
                    </span>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center border border-ink transition-colors ${
                      isOpen ? "bg-ink text-paper" : "bg-white text-ink"
                    }`}
                  >
                    {isOpen ? (
                      <Minus weight={OV_ICON_WEIGHT} className="h-4 w-4" />
                    ) : (
                      <Plus weight={OV_ICON_WEIGHT} className="h-4 w-4" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    className="grid gap-6 border-t border-ink/15 bg-paper px-4 py-5 sm:grid-cols-12 sm:px-6"
                  >
                    <div className="sm:col-span-7">
                      <p className="font-mono text-[0.68rem] uppercase tracking-wider text-ink-soft sm:hidden">
                        {era.years}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink">
                        {era.thesis}
                      </p>
                      <blockquote className={`mt-3 border-l-4 pl-3 text-xs italic text-ink-soft ${spotBorderClass}`}>
                        &ldquo;{era.pullQuote}&rdquo;
                      </blockquote>
                    </div>

                    <div className="flex flex-col justify-between gap-4 sm:col-span-5 sm:items-end sm:text-right">
                      <div className="flex gap-3 font-mono text-xs uppercase text-ink-soft">
                        <span>{era.albumsCount} Releases</span>
                        <span>·</span>
                        <span>{era.trackCount} Tracks</span>
                        <span>·</span>
                        <span>{era.momentsCount} Beats</span>
                      </div>
                      <Link
                        href={`/eras/${era.slug}`}
                        className="inline-flex items-center gap-1.5 border border-ink bg-ink px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-paper transition-colors hover:bg-danfo hover:text-ink"
                      >
                        <span>Read Chapter {num}</span>
                        <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 4. STEPPED CAREER PROGRESSION (Image 5 staircase + track volume)   */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="stepped-strip-heading" className="border-2 border-ink bg-paper p-6 sm:p-8">
        <div className="border-b border-ink pb-5">
          <span className="font-mono text-[0.7rem] uppercase tracking-widest text-ink-soft">
            Section 03 · Stepped Career Progression
          </span>
          <h3
            id="stepped-strip-heading"
            className="mt-2 font-display text-display-md uppercase leading-none text-ink"
          >
            DISCOVER THE ARC ACROSS SIX ERAS
          </h3>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
          {eras.map((era, idx) => {
            const num = String(era.order).padStart(2, "0");
            const active = selectedStepSlug === era.slug;
            const stepMinHeights = [
              "lg:min-h-[168px]",
              "lg:min-h-[196px]",
              "lg:min-h-[224px]",
              "lg:min-h-[252px]",
              "lg:min-h-[280px]",
              "lg:min-h-[308px]",
            ];
            return (
              <button
                key={era.slug}
                type="button"
                onClick={() => setSelectedStepSlug(era.slug)}
                aria-pressed={active}
                className={`flex flex-col justify-between border border-ink text-left transition-colors ${stepMinHeights[idx] ?? ""} ${
                  active ? "bg-ink text-paper" : "bg-white text-ink hover:bg-paper-dim"
                }`}
              >
                <div>
                  <div className={`h-2 w-full ${active ? spotBarClass : "bg-ink/20"}`} />
                  <div className="flex items-center justify-between px-3 pt-3">
                    <span className="font-mono text-[0.7rem] font-bold opacity-75">
                      {num}
                    </span>
                    <span className="font-mono text-[0.65rem] opacity-75">
                      {era.trackCount} trk
                    </span>
                  </div>
                </div>

                <div className="p-3">
                  <div className="font-mono text-[0.65rem] uppercase opacity-75">
                    {era.years}
                  </div>
                  <div className="mt-1 font-display text-xl uppercase leading-tight">
                    {era.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {selectedStepEra && (
          <div
            aria-live="polite"
            className="mt-4 flex flex-wrap items-center justify-between gap-4 border border-ink bg-white px-5 py-4"
          >
            <div>
              <span className="font-mono text-[0.68rem] uppercase tracking-wider text-ink-soft">
                Chapter {String(selectedStepEra.order).padStart(2, "0")} · {selectedStepEra.years} · {selectedStepEra.albumsCount} releases ({selectedStepEra.trackCount} tracks)
              </span>
              <p className="mt-1 text-sm text-ink">{selectedStepEra.thesis}</p>
            </div>
            <Link
              href={`/eras/${selectedStepEra.slug}`}
              className={`inline-flex items-center gap-1.5 border border-ink px-3.5 py-2 text-xs font-bold uppercase tracking-wider ${spotBgClass}`}
            >
              <span>Open {selectedStepEra.title}</span>
              <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 5. TRUE ORTHOGONAL DYNASTY SCHEMATIC (Diagram Design + graph.json) */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="hairline-schematic-heading" className="border-2 border-ink bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-5">
          <div>
            <span className="font-mono text-[0.7rem] uppercase tracking-widest text-ink-soft">
              Section 04 · Orthogonal Dynasty Schematic (content/influence/graph.json)
            </span>
            <h3
              id="hairline-schematic-heading"
              className="mt-2 font-display text-display-md uppercase leading-none text-ink"
            >
              YBNL DYNASTY &amp; DISTRIBUTION MAP
            </h3>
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
                className={`min-h-9 border border-ink px-2.5 py-1 font-mono text-[0.7rem] font-bold uppercase ${
                  edgeFilter === f.id
                    ? "bg-ink text-paper"
                    : "bg-paper text-ink hover:bg-paper-dim"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Interactive Orthogonal SVG + Native Accessible Node Buttons */}
        <div className="relative mt-6 hidden border border-ink bg-paper md:block">
          <div className="relative aspect-[960/470] w-full">
            <svg
              viewBox="0 0 960 470"
              className="h-full w-full"
              role="img"
              aria-label="Orthogonal lineage schematic showing connections from ID Cabasa, Dagrin, Yoruba street rap, Empire, and Eskeez through Olamide to YBNL signings and peers"
            >
              <defs>
                <marker
                  id="arrow-ink"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#181410" />
                </marker>
                <marker
                  id="arrow-spot"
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

              {/* Column Header Bands */}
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
                    fill="#FFFFFF"
                    stroke="#181410"
                    strokeWidth="1"
                  />
                  <text
                    x={col.x + col.w / 2}
                    y={41}
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#181410"
                  >
                    {col.title}
                  </text>
                </g>
              ))}

              {/* Real Orthogonal Edges */}
              {diagram.edges.map((edge) => {
                const { d, labelX, labelY, isReachRail } = buildOrthogonalPath(edge);
                if (!d) return null;
                const matchesFilter =
                  edgeFilter === "all" || classifyEdge(edge) === edgeFilter;
                const touchesSelected =
                  edge.from === selectedNodeId || edge.to === selectedNodeId;
                const highlighted = matchesFilter && touchesSelected;
                const dimmed = !matchesFilter || !touchesSelected;

                return (
                  <g
                    key={`${edge.from}->${edge.to}`}
                    opacity={highlighted ? 1 : dimmed && touchesSelected ? 0.45 : matchesFilter ? 0.4 : 0.14}
                  >
                    <path
                      d={d}
                      fill="none"
                      stroke={highlighted ? spotFill : "#181410"}
                      strokeWidth={highlighted ? 2.2 : 1.15}
                      strokeDasharray={isReachRail ? "5 4" : undefined}
                      markerEnd={highlighted ? "url(#arrow-spot)" : "url(#arrow-ink)"}
                    />
                    {highlighted && (
                      <g>
                        <rect
                          x={labelX - 36}
                          y={labelY - 9}
                          width="72"
                          height="18"
                          fill="#181410"
                        />
                        <text
                          x={labelX}
                          y={labelY + 3.5}
                          textAnchor="middle"
                          fontFamily="monospace"
                          fontSize="8.5"
                          fontWeight="700"
                          fill="#F4EFE6"
                        >
                          {edge.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Native Accessible Button Nodes aligned to exact SVG coordinates */}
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
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col justify-center border px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    isSelected
                      ? `${spotBgClass} border-ink font-bold`
                      : isConnected
                        ? "border-ink bg-white text-ink"
                        : "border-ink/40 bg-white/95 text-ink-soft hover:border-ink hover:text-ink"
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

        {/* Mobile / Tablet Accessible Node Picker (< md) */}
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
                    ? `${spotBgClass} border-ink`
                    : "border-ink/35 bg-paper text-ink"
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

        {/* Live Node Dossier Readout */}
        {selectedDiagramNode && (
          <div
            aria-live="polite"
            className="mt-4 grid gap-4 border border-ink bg-paper p-5 lg:grid-cols-12"
          >
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2 py-0.5 font-mono text-[0.68rem] font-bold uppercase ${spotBgClass}`}>
                  {selectedDiagramNode.role}
                </span>
                {selectedDiagramNode.signedYear && (
                  <span className="border border-ink/30 bg-white px-2 py-0.5 font-mono text-[0.68rem] uppercase text-ink">
                    YBNL {selectedDiagramNode.signedYear}
                    {selectedDiagramNode.departedYear
                      ? `–${selectedDiagramNode.departedYear}`
                      : selectedDiagramNode.alumni
                        ? " (Alumni)"
                        : "–present"}
                  </span>
                )}
              </div>
              <h4 className="mt-2 font-display text-2xl uppercase text-ink">
                {selectedDiagramNode.name}
              </h4>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                {selectedDiagramNode.blurb}
              </p>
            </div>

            <div className="border-t border-ink/20 pt-4 lg:col-span-6 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
              <div className="font-mono text-[0.68rem] font-bold uppercase tracking-widest text-ink-soft">
                Verified Edges ({connectedEdgesForSelected.length})
              </div>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {connectedEdgesForSelected.map((edge) => (
                  <li
                    key={`${edge.from}-${edge.to}-${edge.label}`}
                    className="border border-ink/30 bg-white px-2.5 py-1 font-mono text-[0.7rem] text-ink"
                  >
                    {nodeNameMap.get(edge.from) ?? edge.from} —[{edge.label}]→{" "}
                    {nodeNameMap.get(edge.to) ?? edge.to}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/influence"
                  className="inline-flex items-center gap-1.5 border border-ink bg-ink px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-paper hover:bg-white hover:text-ink"
                >
                  <span>Full {stats.influenceNodes}-Node Influence Map</span>
                  <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                </Link>
                {selectedDiagramNode.eraSlug && (
                  <Link
                    href={`/eras/${selectedDiagramNode.eraSlug}`}
                    className="inline-flex items-center gap-1.5 border border-ink bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-paper-dim"
                  >
                    <span>Era Chapter</span>
                    <ArrowRight weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
