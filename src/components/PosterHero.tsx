import type { CSSProperties, ReactNode } from "react";

/**
 * 2027 Carbon Monograph Hero used across primary editorial chapters and
 * specialty index pages: architectural 1px rules, catalog index ribbon,
 * ink-reveal headline, and subtle grid texture.
 */
export default function PosterHero({
  kickerLeft,
  kickerRight,
  eyebrow,
  title,
  intro,
  accent = "var(--color-spot, #E8A800)",
  onAccent = "var(--color-spot-ink, #0E0D0C)",
  children,
  size = "lg",
}: {
  kickerLeft?: string;
  kickerRight?: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  accent?: string;
  onAccent?: string;
  children?: ReactNode;
  size?: "xl" | "lg";
}) {
  return (
    <section className="relative border-b border-[#F3EFE7]/20 bg-[#0E0D0C] px-5 py-14 text-[#F3EFE7] sm:px-8 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(243,239,231,0.5) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />
      <div className="relative mx-auto max-w-6xl">
        {kickerLeft || kickerRight ? (
          <div className="mb-8 flex flex-col gap-1 border-b border-[#F3EFE7]/18 pb-4 font-mono text-[0.72rem] tracking-[0.14em] uppercase text-[#F3EFE7]/65 sm:flex-row sm:justify-between sm:gap-4">
            <span>{kickerLeft}</span>
            <span>{kickerRight}</span>
          </div>
        ) : null}
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <span
            className="inline-block px-3 py-1 font-mono text-[0.7rem] font-bold tracking-[0.12em] uppercase"
            style={{ background: accent, color: onAccent }}
          >
            {eyebrow}
          </span>
          <span className="border border-[#F3EFE7]/25 px-2.5 py-1 font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#F3EFE7]/75">
            Studio Monograph · 2027
          </span>
          <span className="hidden font-mono text-[0.68rem] tracking-[0.12em] uppercase text-[#F3EFE7]/55 sm:inline-block">
            BARIGA 6.53°N → LONDON 51.50°N
          </span>
        </div>
        <h1
          className={`ov-ink-wipe font-display ${
            size === "xl" ? "text-display-xl" : "text-display-lg"
          } max-w-[16ch] text-[#F3EFE7]`}
          style={{ "--ov-wipe-color": accent } as CSSProperties}
        >
          {title}
        </h1>
        {intro ? (
          <p className="mt-5 max-w-[64ch] text-base leading-relaxed text-[#F3EFE7]/78 sm:text-lg">
            {intro}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
