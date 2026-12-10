"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowUpRight, Disc, GearSix, Play, Power } from "@phosphor-icons/react";
import { usePlayer, type PlayerTrack } from "@/components/player/PlayerDock";
import FloatingCallout from "@/components/ui/FloatingCallout";
import { hasAnyEmbed } from "@/lib/embeds";
import { OV_ICON_WEIGHT } from "@/lib/icons";

export interface TurntableCue {
  slug: string;
  order: number;
  title: string;
  years: string;
  flagshipTitle: string;
  flagshipSlug: string;
  flagshipYear: number;
  trackCount: number;
  albumsCount: number;
  thesis: string;
  sampleTrack?: PlayerTrack | null;
}

const DEFAULT_CUES: TurntableCue[] = [
  {
    slug: "the-upstart",
    order: 1,
    title: "The Upstart",
    years: "2010–2011",
    flagshipTitle: "Rapsodi",
    flagshipSlug: "rapsodi",
    flagshipYear: 2011,
    trackCount: 17,
    albumsCount: 1,
    thesis: "Bariga street vernacular at Coded Tunes.",
  },
  {
    slug: "first-of-all",
    order: 2,
    title: "First of All / YBNL",
    years: "2012–2013",
    flagshipTitle: "Baddest Guy Ever Liveth",
    flagshipSlug: "baddest-guy-ever-liveth",
    flagshipYear: 2013,
    trackCount: 20,
    albumsCount: 2,
    thesis: "Launching YBNL Nation and independent ownership.",
  },
  {
    slug: "street-king",
    order: 3,
    title: "Street King",
    years: "2014–2017",
    flagshipTitle: "Eyán Mayweather",
    flagshipSlug: "eyan-mayweather",
    flagshipYear: 2015,
    trackCount: 21,
    albumsCount: 5,
    thesis: "Yearly albums, OLIC stadium runs, and national hits.",
  },
  {
    slug: "reinvention",
    order: 4,
    title: "Reinvention",
    years: "2018–2020",
    flagshipTitle: "Carpe Diem",
    flagshipSlug: "carpe-diem",
    flagshipYear: 2020,
    trackCount: 12,
    albumsCount: 3,
    thesis: "EMPIRE joint venture and smooth Afrobeats pivot.",
  },
  {
    slug: "elder-statesman",
    order: 5,
    title: "Elder Statesman",
    years: "2021–2023",
    flagshipTitle: "Unruly",
    flagshipSlug: "unruly",
    flagshipYear: 2023,
    trackCount: 15,
    albumsCount: 2,
    thesis: "Curating Asake & Fireboy while refining sonic poise.",
  },
  {
    slug: "legacy",
    order: 6,
    title: "Legacy",
    years: "2024–Present",
    flagshipTitle: "Time and Space",
    flagshipSlug: "time-and-space",
    flagshipYear: 2026,
    trackCount: 10,
    albumsCount: 3,
    thesis: "The self-titled chapter — growing as the story keeps being written.",
  },
];

const ARM_ROTATIONS = [-12, -5, 1, 7, 13, 19];

const STROBE_PIPS = Array.from({ length: 36 }, (_, i) => {
  const ang = (i / 36) * Math.PI * 2;
  return {
    cx: Number((205 + Math.cos(ang) * 101).toFixed(1)),
    cy: Number((160 + Math.sin(ang) * 50.5).toFixed(1)),
  };
});

const STATOR_COILS = Array.from({ length: 12 }, (_, i) => {
  const ang = (i / 12) * Math.PI * 2;
  return {
    x: Number((205 + Math.cos(ang) * 32).toFixed(1)),
    y: Number((166 + Math.sin(ang) * 16).toFixed(1)),
  };
});

export default function DirectDriveTurntable({
  cues = DEFAULT_CUES,
}: {
  cues?: TurntableCue[];
}) {
  const safeCues = cues.length > 0 ? cues : DEFAULT_CUES;
  const uid = useId().replace(/:/g, "");
  const [running, setRunning] = useState(true);
  const [lifted, setLifted] = useState(false);
  const [activeIdx, setActiveIdx] = useState(safeCues.length - 1);
  const [pitchPct, setPitchPct] = useState(0);

  const vinylRef = useRef<SVGGElement>(null);
  const player = usePlayer();

  const currentIdx = Math.min(activeIdx, safeCues.length - 1);
  const activeCue = safeCues[currentIdx];
  const armDeg = running ? (ARM_ROTATIONS[currentIdx] ?? 13) : -24;
  const pitchYOffset = -pitchPct * 0.8;

  const sampleTrack = activeCue.sampleTrack ?? null;
  const canPlaySample = Boolean(sampleTrack && hasAnyEmbed(sampleTrack));
  const isSamplePlaying = Boolean(
    sampleTrack && player.track?.id === sampleTrack.id,
  );

  useEffect(() => {
    const el = vinylRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tween = gsap.to(el, {
        rotation: 360,
        duration: 8,
        repeat: -1,
        ease: "none",
        svgOrigin: "0 0",
        transformOrigin: "0px 0px",
        paused: !running,
      });
      tween.timeScale(1 + pitchPct / 100);
      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [running, pitchPct]);

  return (
    <div
      data-tour="turntable-anatomy"
      className="border-3 border-paper/35 bg-[#1E1914] text-paper shadow-[6px_6px_0_var(--color-danfo)]"
    >
      <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {/* Hardware Cutaway Stage */}
        <div className="relative border-b-3 border-ink bg-paper p-5 text-ink sm:p-8 lg:border-r-3 lg:border-b-0">
          <svg
            viewBox="0 0 480 320"
            role="img"
            aria-label={`Cutaway Direct-Drive Turntable cueing era ${activeCue.order}: ${activeCue.title}`}
            className="mx-auto block w-full max-w-[540px] overflow-visible"
          >
            <defs>
              <linearGradient id={`${uid}-metal-top`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ECEEF2" />
                <stop offset="55%" stopColor="#C8CCD4" />
                <stop offset="100%" stopColor="#9BA2AE" />
              </linearGradient>
              <linearGradient id={`${uid}-metal-side`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6F7682" />
                <stop offset="100%" stopColor="#353940" />
              </linearGradient>
              <linearGradient id={`${uid}-brass`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F7DA88" />
                <stop offset="50%" stopColor="#C8962E" />
                <stop offset="100%" stopColor="#765210" />
              </linearGradient>
              <radialGradient id={`${uid}-vinyl`} cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#383533" />
                <stop offset="35%" stopColor="#1A1817" />
                <stop offset="100%" stopColor="#090807" />
              </radialGradient>
            </defs>

            {/* Rubber isolation feet + base drop shadow */}
            <ellipse cx="242" cy="276" rx="188" ry="32" fill="#181410" opacity="0.16" />
            <g fill="#22201E" stroke="#181410" strokeWidth="1.4">
              <ellipse cx="96" cy="222" rx="16" ry="7" />
              <ellipse cx="240" cy="282" rx="18" ry="8" />
              <ellipse cx="394" cy="212" rx="16" ry="7" />
            </g>

            {/* Plinth 4-tone isometric housing */}
            <polygon
              points="240,274 416,186 416,204 240,292"
              fill="#2A2D33"
              stroke="#181410"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon
              points="240,274 64,186 64,204 240,292"
              fill="#4C515B"
              stroke="#181410"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon
              points="240,256 416,168 416,186 240,274"
              fill={`url(#${uid}-metal-side)`}
              stroke="#181410"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon
              points="240,256 64,168 64,186 240,274"
              fill="#9AA0AC"
              stroke="#181410"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon
              points="240,80 416,168 240,256 64,168"
              fill={`url(#${uid}-metal-top)`}
              stroke="#181410"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />

            {/* Machined Platter Well + Copper Direct-Drive Stator Coils */}
            <ellipse
              cx="205"
              cy="166"
              rx="108"
              ry="54"
              fill="#26292E"
              stroke="#181410"
              strokeWidth="1.6"
            />
            <ellipse
              cx="205"
              cy="166"
              rx="52"
              ry="26"
              fill="#181614"
              stroke="#4A423A"
              strokeWidth="1"
            />
            {STATOR_COILS.map((coil, i) => (
              <ellipse
                key={i}
                cx={coil.x}
                cy={coil.y}
                rx="6"
                ry="3.2"
                fill="#B86B28"
                stroke="#181410"
                strokeWidth="0.9"
              />
            ))}
            <ellipse
              cx="205"
              cy="166"
              rx="12"
              ry="6"
              fill={`url(#${uid}-brass)`}
              stroke="#181410"
              strokeWidth="1.2"
            />

            {/* Strobe Platter & Isometric Vinyl */}
            <g
              style={{
                transform: lifted ? "translateY(-30px)" : "translateY(0px)",
                transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              <ellipse
                cx="205"
                cy="160"
                rx="106"
                ry="53"
                fill="#B8BEC8"
                stroke="#181410"
                strokeWidth="1.6"
              />
              {STROBE_PIPS.map((pip, i) => (
                <circle key={i} cx={pip.cx} cy={pip.cy} r="1.4" fill="#181410" />
              ))}

              {/* True Isometric Projection Plane (scale Y = 0.5) */}
              <g transform="translate(205, 158) scale(1, 0.5)">
                <g ref={vinylRef}>
                  <circle
                    cx="0"
                    cy="0"
                    r="96"
                    fill={`url(#${uid}-vinyl)`}
                    stroke="#181410"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="84"
                    fill="none"
                    stroke="rgba(244,239,230,0.16)"
                    strokeWidth="1"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="70"
                    fill="none"
                    stroke="rgba(244,239,230,0.12)"
                    strokeWidth="1"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="56"
                    fill="none"
                    stroke="rgba(244,239,230,0.14)"
                    strokeWidth="1"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="42"
                    fill="none"
                    stroke="rgba(244,239,230,0.11)"
                    strokeWidth="1"
                  />
                  <line
                    x1="36"
                    y1="0"
                    x2="90"
                    y2="0"
                    stroke="rgba(244,239,230,0.16)"
                    strokeWidth="1.4"
                  />
                  <line
                    x1="-36"
                    y1="0"
                    x2="-90"
                    y2="0"
                    stroke="rgba(244,239,230,0.1)"
                    strokeWidth="1.2"
                  />
                  {/* Saturated P3 Danfo Center Label */}
                  <circle
                    cx="0"
                    cy="0"
                    r="30"
                    fill="var(--color-danfo)"
                    stroke="#181410"
                    strokeWidth="1.8"
                  />
                  <circle cx="0" cy="-21" r="2.2" fill="#181410" />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontSize="9"
                    fontWeight="700"
                    fill="#181410"
                  >
                    {`ERA 0${activeCue.order}`}
                  </text>
                  <text
                    x="0"
                    y="15"
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontSize="6"
                    fontWeight="700"
                    fill="#181410"
                  >
                    33 RPM
                  </text>
                </g>

                <path
                  d="M 0 0 L 74 -58 A 96 96 0 0 1 94 -12 Z"
                  fill="rgba(255,255,255,0.09)"
                  pointerEvents="none"
                />
                <path
                  d="M 0 0 L -74 58 A 96 96 0 0 1 -94 12 Z"
                  fill="rgba(255,255,255,0.06)"
                  pointerEvents="none"
                />
              </g>

              <ellipse
                cx="205"
                cy="157"
                rx="5"
                ry="2.5"
                fill="#E6E8EC"
                stroke="#181410"
                strokeWidth="1.2"
              />
              <rect
                x="203.2"
                y="148"
                width="3.6"
                height="9"
                fill="#D5D9E0"
                stroke="#181410"
                strokeWidth="1"
              />
            </g>

            {/* Pitch Fader Slot */}
            <polygon
              points="336,162 362,149 384,160 358,173"
              fill="#2A2D33"
              stroke="#181410"
              strokeWidth="1.4"
            />
            <line
              x1="346"
              y1="162"
              x2="374"
              y2="156"
              stroke="#181410"
              strokeWidth="3"
            />
            <polygon
              points="354,154 366,148 372,152 360,158"
              fill="#E6E8EC"
              stroke="#181410"
              strokeWidth="1.4"
              style={{
                transform: `translate(${pitchYOffset * 1.4}px, ${-pitchYOffset * 0.7}px)`,
                transition: "transform 0.2s ease",
              }}
            />

            {/* Strobe Pilot Lamp */}
            <polygon
              points="104,176 118,169 118,184 104,191"
              fill="#2A2D33"
              stroke="#181410"
              strokeWidth="1.3"
            />
            <circle
              cx="114"
              cy="176"
              r="5"
              fill={running ? "var(--color-danfo)" : "#4A423A"}
              stroke="#181410"
              strokeWidth="1.3"
            />

            {/* Brass Gimbal S-Tonearm */}
            <g>
              <ellipse
                cx="322"
                cy="126"
                rx="22"
                ry="11"
                fill={`url(#${uid}-brass)`}
                stroke="#181410"
                strokeWidth="1.5"
              />
              <ellipse
                cx="322"
                cy="120"
                rx="14"
                ry="7"
                fill="#353940"
                stroke="#181410"
                strokeWidth="1.4"
              />
              <ellipse
                cx="342"
                cy="118"
                rx="7"
                ry="4"
                fill={`url(#${uid}-brass)`}
                stroke="#181410"
                strokeWidth="1.2"
              />
              <g
                style={{
                  transformOrigin: "322px 120px",
                  transform: `rotate(${armDeg}deg)`,
                  transition: "transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                <ellipse
                  cx="338"
                  cy="108"
                  rx="9"
                  ry="6"
                  fill={`url(#${uid}-brass)`}
                  stroke="#181410"
                  strokeWidth="1.4"
                />
                <path
                  d="M 334 111 L 322 120 Q 308 148 282 162 L 260 174"
                  fill="none"
                  stroke="#E6E8EC"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 334 111 L 322 120 Q 308 148 282 162 L 260 174"
                  fill="none"
                  stroke="#181410"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <polygon
                  points="262,170 248,177 254,183 268,176"
                  fill="#2A2D33"
                  stroke="#181410"
                  strokeWidth="1.4"
                />
                <rect
                  x="249"
                  y="177"
                  width="6"
                  height="5"
                  fill={`url(#${uid}-brass)`}
                  stroke="#181410"
                  strokeWidth="1"
                />
              </g>
            </g>
          </svg>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <FloatingCallout
              trigger={<span>How the needle tracks eras</span>}
              title="Outer rim (2011) to inner groove (2026)"
              body="Selecting an era moves the tonearm inward across the vinyl — starting with Rapsodi on the outer edge and ending with Time and Space near the center label."
              triggerClassName="border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-ink shadow-paste-sm hover:bg-danfo"
              theme="carbon"
            />
          </div>
        </div>

        {/* Right Control Deck */}
        <div className="flex flex-col justify-between p-5 sm:p-7">
          <div>
            <div className="flex flex-wrap items-center gap-2 border-b-2 border-paper/20 pb-4">
              <button
                type="button"
                aria-pressed={running}
                onClick={() => setRunning((r) => !r)}
                className={`inline-flex items-center gap-1.5 border-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                  running
                    ? "border-danfo bg-danfo text-ink"
                    : "border-paper/35 text-paper hover:border-danfo"
                }`}
              >
                <Power className="h-3.5 w-3.5" weight={OV_ICON_WEIGHT} aria-hidden />
                {running ? "Pause" : "Spin"}
              </button>

              <button
                type="button"
                aria-pressed={lifted}
                onClick={() => setLifted((l) => !l)}
                className={`inline-flex items-center gap-1.5 border-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                  lifted
                    ? "border-danfo bg-danfo text-ink"
                    : "border-paper/35 text-paper hover:border-danfo"
                }`}
              >
                <GearSix className="h-3.5 w-3.5" weight={OV_ICON_WEIGHT} aria-hidden />
                {lifted ? "Seat platter" : "Lift platter"}
              </button>

              <div className="ml-auto flex items-center gap-2 text-xs">
                <label htmlFor={`${uid}-pitch`} className="text-ink-muted">
                  Pitch ({pitchPct >= 0 ? `+${pitchPct}%` : `${pitchPct}%`})
                </label>
                <input
                  id={`${uid}-pitch`}
                  type="range"
                  min={-8}
                  max={8}
                  step={1}
                  value={pitchPct}
                  onChange={(e) => setPitchPct(Number(e.target.value))}
                  aria-label="Turntable speed pitch adjustment"
                  className="h-1.5 w-20 cursor-pointer accent-danfo"
                />
              </div>
            </div>

            {/* 6-Era Needle Cue Buttons */}
            <div className="mt-5">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
                Cue an era
              </p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3">
                {safeCues.map((cue, idx) => {
                  const selected = idx === currentIdx;
                  return (
                    <button
                      key={cue.slug}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActiveIdx(idx)}
                      className={`border-2 px-2.5 py-2 text-left text-xs transition-colors ${
                        selected
                          ? "border-danfo bg-danfo font-bold text-ink shadow-[2px_2px_0_var(--color-paper)]"
                          : "border-paper/25 text-paper hover:border-danfo"
                      }`}
                    >
                      <span className="block text-[0.7rem] opacity-80">
                        {cue.flagshipYear}
                      </span>
                      <span className="block truncate font-bold">{cue.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Era Details + Idea #1 Play Era Cut Button */}
            <div className="mt-5 border-2 border-paper/25 bg-ink p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-danfo">
                <span className="font-bold">{activeCue.years}</span>
                <span className="text-ink-muted tabular-nums">
                  {activeCue.albumsCount} {activeCue.albumsCount === 1 ? "release" : "releases"} ·{" "}
                  {activeCue.trackCount} tracks
                </span>
              </div>

              <h3 className="font-display mt-1.5 text-3xl uppercase leading-none text-paper">
                {activeCue.title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-paper/80">
                {activeCue.thesis}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-paper/15 pt-4">
                <div className="flex items-center gap-2 text-xs text-paper">
                  <Disc className="h-4 w-4 text-danfo" weight={OV_ICON_WEIGHT} aria-hidden />
                  <span>
                    <strong>{activeCue.flagshipTitle}</strong> ({activeCue.flagshipYear})
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {canPlaySample && sampleTrack ? (
                    <button
                      type="button"
                      onClick={() => player.toggle(sampleTrack)}
                      className={`inline-flex items-center gap-1.5 border-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                        isSamplePlaying
                          ? "border-danfo bg-ink text-danfo"
                          : "border-ink bg-danfo text-ink shadow-[2px_2px_0_var(--color-paper)] hover:opacity-90"
                      }`}
                    >
                      <Play size={12} weight="fill" aria-hidden />
                      {isSamplePlaying ? "Playing cut" : `Play ${sampleTrack.title}`}
                    </button>
                  ) : null}

                  <Link
                    href={`/albums/${activeCue.flagshipSlug}`}
                    className="inline-flex items-center gap-1 border-2 border-paper/40 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-paper hover:border-danfo hover:text-danfo"
                  >
                    Open release
                    <ArrowUpRight className="h-3.5 w-3.5" weight={OV_ICON_WEIGHT} aria-hidden />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
