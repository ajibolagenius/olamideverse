import { ACCENTS } from "@/lib/accents";
import { momentAnchor } from "@/lib/anchors";
import type { Era } from "@/lib/content";

/**
 * "The moments" timeline. Live eras pin the intro panel while beats scroll
 * past (pin-scroll); the open Legacy era is a plain list ("so far").
 * Each beat keeps `id={momentAnchor(...)}` so influence/impact can deep-link in.
 */
export default function EraMoments({ era }: { era: Era }) {
  if (era.moments.length === 0) return null;
  const a = ACCENTS[era.accent];
  const yearColor = a.onSolid === "#181410" ? a.gradient[1] : a.solid;

  const beats = (
    <ol className="border-t border-studio-ink">
      {era.moments.map((m, i) => (
        <li
          key={m.year + i}
          id={momentAnchor(m.year, m.title)}
          className="grid scroll-mt-28 gap-1 border-b border-studio-ink/20 py-5 sm:grid-cols-[7rem_1fr] sm:gap-6"
        >
          <span className="font-display text-3xl leading-none" style={{ color: yearColor }}>
            {m.year}
          </span>
          <div>
            {m.title ? <h3 className="text-lg font-bold">{m.title}</h3> : null}
            <p className="mt-1 max-w-[62ch] leading-relaxed text-studio-muted">{m.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );

  return (
    <section className="bg-studio-paper px-4 py-14 text-studio-ink sm:px-8 lg:py-20">
      <div className={`mx-auto max-w-7xl ${era.open ? "" : "ov-pin-section grid gap-10 lg:grid-cols-[320px_1fr]"}`}>
        <div className={era.open ? "mb-8" : "ov-pin-panel lg:self-start"}>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-studio-muted">
            {era.open ? "The moments so far" : "The moments"}
          </p>
          <h2 className="mt-2 font-display text-[clamp(2rem,5vw,3.5rem)] uppercase leading-[0.95]">
            {era.moments.length} beats
            {era.momentsSpan ? (
              <>
                <br />
                <span style={{ color: yearColor }}>{era.momentsSpan}</span>
              </>
            ) : null}
          </h2>
        </div>
        {beats}
      </div>
    </section>
  );
}
