import type { CSSProperties, ReactNode } from "react";

export type Stat = { label: string; value: ReactNode };

/**
 * Page hero in the home-page style: kicker chip + mono line, Anton title with a
 * spot second line, a ruled blurb, actions, then a hairline stat row.
 * `spot` lets a page (an era) swap the yellow for its own accent.
 */
export default function StudioHero({
  tag,
  kicker,
  title,
  spotLine,
  intro,
  actions,
  aside,
  stats,
  spot: spotIn,
  spotInk: spotInkIn,
  spotText,
}: {
  tag: string;
  kicker?: string;
  title: ReactNode;
  spotLine?: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  stats?: Stat[];
  spot?: string;
  spotInk?: string;
  /** Text/rule colour on ink, when `spot` itself is too dark to read there. */
  spotText?: string;
}) {
  const spot = spotIn ?? "var(--color-studio-spot)";
  const spotInk = spotInkIn ?? "var(--color-studio-ink)";
  return (
    <section
      className="bg-studio-ink px-4 pt-12 pb-10 text-studio-paper sm:px-8 lg:pt-16"
      style={{ "--hero-spot": spotText ?? spot } as CSSProperties}
    >
      <div className={`mx-auto max-w-7xl ${aside ? "grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-center" : ""}`}>
        <div>
          <p className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.18em]">
            <span className="px-2 py-0.5 font-bold" style={{ background: spot, color: spotInk }}>
              {tag}
            </span>
            {kicker ? <span className="text-studio-paper/60">{kicker}</span> : null}
          </p>
          <h1 className="mt-5 font-display uppercase leading-[0.88]">
            <span className="block text-[clamp(3rem,9vw,7.5rem)]">{title}</span>
            {spotLine ? (
              <span className="mt-1 block text-[clamp(1.75rem,4.5vw,3.75rem)] text-(--hero-spot)">{spotLine}</span>
            ) : null}
          </h1>
          {intro ? (
            <p className="mt-6 max-w-[56ch] border-l-2 border-(--hero-spot) pl-4 text-base leading-relaxed text-studio-paper/80 sm:text-lg">
              {intro}
            </p>
          ) : null}
          {actions ? <div className="mt-7 flex flex-wrap gap-3">{actions}</div> : null}
        </div>
        {aside}
      </div>
      {stats?.length ? (
        <dl className="mx-auto mt-12 grid max-w-7xl grid-cols-2 border-t border-l border-studio-paper/20 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="border-r border-b border-studio-paper/20 px-4 py-4 sm:px-5">
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-studio-paper/55">{s.label}</dt>
              <dd className="mt-1 font-display text-2xl uppercase sm:text-3xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}

/** Primary (spot) and secondary (outline) actions matching the home hero. */
export const studioCta = {
  primary:
    "inline-flex min-h-11 items-center gap-2 border-2 border-studio-ink bg-studio-spot px-4 font-mono text-xs font-bold uppercase tracking-wider text-studio-ink shadow-[4px_4px_0_var(--color-studio-paper)] transition-transform hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none",
  secondary:
    "inline-flex min-h-11 items-center gap-2 border border-studio-paper/40 px-4 font-mono text-xs font-bold uppercase tracking-wider text-studio-paper transition-colors hover:border-studio-paper hover:bg-studio-paper hover:text-studio-ink",
  light:
    "inline-flex min-h-11 items-center gap-2 border border-studio-ink px-4 font-mono text-xs font-bold uppercase tracking-wider text-studio-ink transition-colors hover:bg-studio-ink hover:text-studio-paper",
};
