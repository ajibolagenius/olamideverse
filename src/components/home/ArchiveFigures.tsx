/**
 * The three "How the archive works" figures, drawn with the anatomy kit
 * (src/components/iso). Geometry is built once at module load; state only
 * moves pre-built groups with CSS transforms, which go still under
 * prefers-reduced-motion (see .ov-iso-move in iso.css).
 */
import type { CSSProperties, ReactNode } from "react";
import "@/components/iso/iso.css";
import { Dots, FaceText, Line, Solid } from "@/components/iso/draw";
import {
  axisVector,
  boxCorners,
  corners,
  cylinder,
  fitProjection,
  insetPlan,
  iso,
  lineOnTop,
  pathOf,
  planOutline,
  sideArc,
  sideMatrix,
  sideSeam,
  slabOf,
  topMatrix,
  topTicks,
  type Plan,
  type Point3,
  type Projection,
} from "@/components/iso/iso-kit";

const W = 560;
const H = 330;

function move(P: Projection, by: Point3, extra?: CSSProperties): CSSProperties {
  const [x, y] = axisVector(P, by);
  return { transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`, ...extra };
}

function Svg({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="iso ov-iso" data-theme="light">
      <svg
        className="iso-svg mx-auto w-full max-w-[560px]"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={label}
        focusable="false"
      >
        {children}
      </svg>
    </div>
  );
}

/** A base plate on four feet, with corner screws and an edge groove. */
function basePlate(plan: Plan, h: number, P: Projection) {
  return {
    halo: slabOf(plan, -4, h + 4, P).fill,
    feet: corners(plan, 10).map(([x, y]) => cylinder(x, y, 5, -4, 4, P, 18)),
    slab: slabOf(plan, 0, h, P, 6, 0.8),
    seam: sideSeam(plan, h * 0.45, P, 6),
    groove: planOutline(insetPlan(plan, 4), h, P, 6),
    screws: corners(plan, 7).map(([x, y]) => iso([x, y, h], P)),
  };
}

function Base({ b }: { b: ReturnType<typeof basePlate> }) {
  return (
    <g key="base">
      <path className="iso-halo" d={b.halo} />
      {b.feet.map((f, i) => (
        <Solid key={i} paths={f} tone="lo" />
      ))}
      <Solid paths={b.slab} tone="mid" inner={<Line d={b.seam} tone="faint" />} />
      <Line d={b.groove} tone="faint" />
      <Dots points={b.screws} size={1.1} tone="mid" />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* 01 · Where the music plays from: a four-slot source rack            */
/* ------------------------------------------------------------------ */

export const SOURCES = [
  { id: "spotify", code: "SP", name: "Spotify" },
  { id: "applemusic", code: "AM", name: "Apple Music" },
  { id: "youtube", code: "YT", name: "YouTube" },
  { id: "audiomack", code: "AK", name: "Audiomack" },
] as const;
export type SourceId = (typeof SOURCES)[number]["id"];

const R_BASE: Plan = { x: -130, y: -50, w: 260, d: 104, r: 7 };
const R_H = 10;
const R_SLOT_X = [-96, -50, -4, 42];
const R_NOTICE_X = 96;
const R_CART: Plan = { x: -17, y: -40, w: 34, d: 28, r: 3 };
const R_CART_H = 36;
const R_RAIL: Plan = { x: -118, y: 20, w: 236, d: 6, r: 1.5 };
const R_CARR: Plan = { x: -14, y: 14, w: 28, d: 20, r: 3 };
const P1 = fitProjection(
  [...boxCorners(R_BASE, -4, R_H), ...boxCorners(R_CART, 0, R_H + R_CART_H + 30)],
  W,
  H,
  { pad: 26, azimuth: 40 },
);

const at = (x: number, plan: Plan): Plan => ({ ...plan, x: plan.x + x });

const RACK = (() => {
  const P = P1;
  const top = R_H;
  return {
    base: basePlate(R_BASE, R_H, P),
    ticks: topTicks(-118, 118, 4, 5, 44, top, [2.5, 5], P),
    slots: R_SLOT_X.map((x) => planOutline(insetPlan(at(x, R_CART), -2.5), top, P, 3)),
    carts: R_SLOT_X.map((x, i) => {
      const plan = at(x, R_CART);
      return {
        solid: slabOf(plan, top, R_CART_H, P, 3, 0.6),
        seam: sideSeam(plan, top + 6, P, 3),
        grip: [0, 1, 2].map((k) =>
          lineOnTop([plan.x + 6, plan.y + 9 + k * 5], [plan.x + plan.w - 6, plan.y + 9 + k * 5], top + R_CART_H, P),
        ),
        label: sideMatrix([plan.x + 5, plan.y + plan.d], top + R_CART_H - 9, P, "left"),
        code: SOURCES[i].code,
        pin: iso([x, plan.y + plan.d, top + 14], P),
      };
    }),
    notice: (() => {
      const plan: Plan = { x: R_NOTICE_X - 14, y: -40, w: 28, d: 28, r: 2 };
      const face = plan.y + plan.d;
      return {
        solid: slabOf(plan, top, 30, P, 3, 0.6),
        rules: [0, 1, 2, 3].map((k) =>
          pathOf([iso([plan.x + 5, face, top + 24 - k * 5], P), iso([plan.x + (k === 3 ? 15 : 23), face, top + 24 - k * 5], P)]),
        ),
      };
    })(),
    rail: slabOf(R_RAIL, top, 4, P, 3, 0.4),
    stops: [R_RAIL.x - 4, R_RAIL.x + R_RAIL.w - 4].map((x) => slabOf({ x, y: 17, w: 8, d: 12, r: 1.5 }, top, 9, P, 3)),
    carriage: slabOf(R_CARR, top + 4, 8, P, 4, 0.6),
    bushings: [R_CARR.x + 3, R_CARR.x + R_CARR.w - 9].map((x) => slabOf({ x, y: 18, w: 6, d: 10, r: 1 }, top, 4, P, 2)),
    arm: slabOf({ x: -3, y: -11, w: 6, d: 27, r: 1.5 }, top + 12, 3, P, 2),
    tip: cylinder(0, -10, 2.4, top + 8, 4, P, 14),
    knob: cylinder(0, 24, 4.5, top + 12, 5, P, 20),
    drawer: (() => {
      const plan: Plan = { x: 122, y: -34, w: 24, d: 46, r: 1.5 };
      return {
        solid: slabOf(plan, 2, 6, P, 2, 0.4),
        well: planOutline(insetPlan(plan, 3.5), 8, P, 2),
        pull: slabOf({ x: 146, y: -18, w: 3, d: 14, r: 1 }, 3.5, 3, P, 2),
        label: topMatrix([124.5, -4], 8, P, "x"),
      };
    })(),
  };
})();

/** Where the carriage parks for each simulated state. */
export function rackPark(removed: ReadonlySet<SourceId>): number {
  const idx = SOURCES.findIndex((s) => !removed.has(s.id));
  return idx === -1 ? R_NOTICE_X : R_SLOT_X[idx];
}

export function SourceRackFigure({
  removed,
  apart,
  label,
}: {
  removed: ReadonlySet<SourceId>;
  apart: boolean;
  label: string;
}) {
  const P = P1;
  const park = rackPark(removed);
  const live = SOURCES.findIndex((s) => !removed.has(s.id));
  return (
    <Svg label={label}>
      <Base b={RACK.base} />
      <Line d={RACK.ticks.minor} tone="faint" />
      <Line d={RACK.ticks.major} tone="lo" />
      {RACK.slots.map((d, i) => (
        <Line key={i} d={d} tone="lo" />
      ))}

      <g className="ov-iso-move" style={move(P, [0, 0, apart ? -10 : 0])}>
        <Solid paths={RACK.drawer.solid} tone="mid" />
        <Line d={RACK.drawer.well} tone="lo" />
        <Solid paths={RACK.drawer.pull} tone="lo" />
        <FaceText transform={RACK.drawer.label} size={3.3} tone="mid">
          NO AUDIO
        </FaceText>
      </g>

      {RACK.carts.map((c, i) => {
        const out = removed.has(SOURCES[i].id);
        return (
          <g
            key={c.code}
            className="ov-iso-move"
            style={move(P, [0, out ? -8 : apart ? -14 : 0, out ? 12 : apart ? 12 : 0], { opacity: out ? 0.28 : 1 })}
          >
            <Solid
              paths={c.solid}
              tone={i === live ? "hi" : "mid"}
              lit={i === live}
              inner={<Line d={c.seam} tone="faint" />}
            />
            {c.grip.map((d, k) => (
              <Line key={k} d={d} tone="faint" />
            ))}
            <FaceText transform={c.label} size={9} tone={i === live ? "hi" : "mid"}>
              {c.code}
            </FaceText>
            <Dots points={[c.pin]} size={1.4} tone={i === live ? "hi" : "lo"} />
          </g>
        );
      })}

      <g className="ov-iso-move" style={move(P, [0, apart ? -14 : 0, apart ? 12 : 0])}>
        <Solid paths={RACK.notice.solid} tone={live === -1 ? "hi" : "mid"} lit={live === -1} />
        {RACK.notice.rules.map((d, k) => (
          <Line key={k} d={d} tone={live === -1 ? "hi" : "lo"} free />
        ))}
      </g>

      <Solid paths={RACK.rail} tone="mid" />
      {RACK.stops.map((s, i) => (
        <Solid key={i} paths={s} tone="mid" />
      ))}

      <g className="ov-iso-move" style={move(P, [park, apart ? 14 : 0, apart ? 18 : 0])}>
        {RACK.bushings.map((s, i) => (
          <Solid key={i} paths={s} tone="lo" />
        ))}
        <Solid paths={RACK.carriage} tone="hi" />
        <Solid paths={RACK.tip} tone="hi" />
        <Solid paths={RACK.arm} tone="hi" />
        <Solid paths={RACK.knob} tone="mid" />
      </g>
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/* 02 · The six eras, by volume: a cartridge rack                      */
/* ------------------------------------------------------------------ */

const E_TRAY: Plan = { x: -150, y: -34, w: 300, d: 68, r: 6 };
const E_H = 9;
const E_GAP = 46;
const E_MAX = 110;
const P2 = fitProjection(
  [...boxCorners(E_TRAY, -4, E_H), ...boxCorners({ x: -165, y: -34, w: 8, d: 8, r: 0 }, 0, E_H + E_MAX + 24)],
  W,
  H,
  { pad: 22, azimuth: 40 },
);

const ERA_RACK = (() => {
  const P = P2;
  const post: Plan = { x: -166, y: -30, w: 9, d: 9, r: 1.5 };
  // Scale ticks on the post's front (+y) face, one every 1/10 of the tallest era.
  const face = post.y + post.d;
  const tickLines = (major: boolean) =>
    Array.from({ length: 11 }, (_, k) => k)
      .filter((k) => (k % 5 === 0) === major)
      .map((k) => {
        const z = E_H + 14 + ((E_MAX - 14) * k) / 10;
        return pathOf([iso([post.x + 1, face, z], P), iso([post.x + (major ? 8 : 5), face, z], P)]);
      })
      .join("");
  const tick = { minor: tickLines(false), major: tickLines(true) };
  return {
    base: basePlate(E_TRAY, E_H, P),
    post: slabOf(post, 0, E_H + E_MAX + 6, P, 2, 0.4),
    postCap: cylinder(post.x + post.w / 2, post.y + post.d / 2, 6, E_H + E_MAX + 6, 3, P, 18),
    tick,
    lip: topTicks(-146, 146, E_GAP, 1, 28, E_H, [4, 4], P),
  };
})();

function slotPlan(i: number): Plan {
  return { x: -125 + i * E_GAP - 15, y: -22, w: 30, d: 40, r: 3 };
}

export function EraRackFigure({
  eras,
  selected,
  apart,
  label,
}: {
  eras: Array<{ slug: string; order: number; trackCount: number }>;
  selected: string;
  apart: boolean;
  label: string;
}) {
  const P = P2;
  const max = Math.max(1, ...eras.map((e) => e.trackCount));
  return (
    <Svg label={label}>
      <Solid paths={ERA_RACK.post} tone="mid" />
      <Line d={ERA_RACK.tick.minor} tone="lo" />
      <Line d={ERA_RACK.tick.major} tone="mid" />
      <Solid paths={ERA_RACK.postCap} tone="mid" />
      <Base b={ERA_RACK.base} />
      <Line d={ERA_RACK.lip.major} tone="faint" />
      {eras.slice(0, 6).map((era, i) => {
        const plan = slotPlan(i);
        const h = 14 + (E_MAX - 14) * (era.trackCount / max);
        const on = era.slug === selected;
        const solid = slabOf(plan, E_H, h, P, 3, 0.6);
        return (
          <g key={era.slug}>
            <Line d={planOutline(insetPlan(plan, -2.5), E_H, P, 3)} tone="lo" />
            <g className="ov-iso-move" style={move(P, [apart ? (i - 2.5) * 10 : 0, 0, on ? 16 : 0])}>
              <Solid paths={solid} tone={on ? "hi" : "mid"} lit={on} inner={<Line d={sideSeam(plan, E_H + 5, P, 3)} tone="faint" />} />
              {[0, 1, 2].map((k) => (
                <Line
                  key={k}
                  d={lineOnTop([plan.x + 6, plan.y + 12 + k * 6], [plan.x + plan.w - 6, plan.y + 12 + k * 6], E_H + h, P)}
                  tone="faint"
                />
              ))}
              <FaceText transform={sideMatrix([plan.x + 4, plan.y + plan.d], E_H + h - 9, P, "left")} size={9} tone={on ? "hi" : "mid"}>
                {`0${era.order}`}
              </FaceText>
            </g>
          </g>
        );
      })}
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/* 03 · How sure are we? Three tally stacks on a counting board        */
/* ------------------------------------------------------------------ */

export const TIERS = ["verified", "documented", "lore"] as const;
export type Tier = (typeof TIERS)[number];

const T_BASE: Plan = { x: -120, y: -40, w: 240, d: 80, r: 7 };
const T_H = 9;
const T_X = [-74, 0, 74];
const CHIP = 3;
const CHIPS_MAX = 25;
const P3 = fitProjection(
  [...boxCorners(T_BASE, -4, T_H), ...boxCorners({ x: -30, y: -30, w: 60, d: 20, r: 0 }, 0, T_H + 4 + CHIPS_MAX * CHIP + 20)],
  W,
  H,
  { pad: 26, azimuth: 35 },
);

const BOARD = (() => {
  const P = P3;
  return {
    base: basePlate(T_BASE, T_H, P),
    trays: T_X.map((x) => ({
      solid: cylinder(x, -4, 24, T_H, 4, P, 48),
      rim: planOutline({ x: x - 20, y: -24, w: 40, d: 40, r: 20 }, T_H + 4, P, 12),
    })),
    labels: T_X.map((x, i) => ({
      m: sideMatrix([x - 22, T_BASE.y + T_BASE.d], 3, P, "left"),
      text: TIERS[i].toUpperCase(),
    })),
  };
})();

export function TallyFigure({
  pct,
  selected,
  apart,
  label,
}: {
  pct: Record<Tier, number>;
  selected: Tier | "all";
  apart: boolean;
  label: string;
}) {
  const P = P3;
  return (
    <Svg label={label}>
      <Base b={BOARD.base} />
      {BOARD.labels.map((l, i) => (
        <FaceText key={l.text} transform={l.m} size={5} tone={selected === TIERS[i] ? "hi" : "mid"}>
          {l.text}
        </FaceText>
      ))}
      {TIERS.map((tier, i) => {
        const x = T_X[i];
        const n = Math.max(1, Math.round((pct[tier] / 100) * CHIPS_MAX));
        const z0 = T_H + 4;
        const h = n * CHIP;
        const on = selected === tier || selected === "all";
        const stack = cylinder(x, -4, 16, z0, h, P, 40, 0.5);
        const seams = Array.from({ length: n - 1 }, (_, k) => sideArc(x, -4, 16, z0 + (k + 1) * CHIP, P, 20)).join("");
        return (
          <g key={tier} className="ov-iso-move" style={move(P, [apart ? (i - 1) * 16 : 0, 0, 0])}>
            <Solid paths={BOARD.trays[i].solid} tone="mid" />
            <Line d={BOARD.trays[i].rim} tone="faint" />
            <g className="ov-iso-move" style={move(P, [0, 0, apart ? 14 : 0])}>
              <Solid
                paths={stack}
                tone={on ? "hi" : "mid"}
                lit={selected === tier}
                inner={<Line d={seams} tone={selected === tier ? "mid" : "faint"} />}
              />
              <FaceText transform={topMatrix([x - 7, -2], z0 + h, P)} size={6.5} tone={on ? "hi" : "lo"}>
                {`${pct[tier]}%`}
              </FaceText>
            </g>
          </g>
        );
      })}
    </Svg>
  );
}
