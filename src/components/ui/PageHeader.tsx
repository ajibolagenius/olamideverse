import type { CSSProperties, ReactNode } from "react";

/**
 * Consistent 2027 Studio Monograph kicker / display title / intro for index
 * and utility pages.
 */
export default function PageHeader({
  kicker,
  title,
  intro,
  children,
  dark = false,
}: {
  kicker?: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  dark?: boolean;
}) {
  return (
    <header
      className={`border-b px-5 py-12 sm:px-8 sm:py-16 ${
        dark
          ? "border-[#F3EFE7]/18 bg-[#0E0D0C] text-[#F3EFE7]"
          : "border-[#0E0D0C]/18 bg-[#F3EFE7] text-[#0E0D0C]"
      }`}
    >
      <div className="mx-auto max-w-6xl">
        {kicker ? (
          <p
            className="mb-3 font-mono text-[0.72rem] font-bold tracking-[0.16em] uppercase"
            style={{
              color: dark
                ? "var(--color-spot, #E8A800)"
                : "var(--color-spot-on-light, #9A6D00)",
            }}
          >
            {kicker}
          </p>
        ) : null}
        <h1
          className={`ov-ink-wipe font-display text-display-lg max-w-[18ch] ${
            dark ? "text-[#F3EFE7]" : "text-[#0E0D0C]"
          }`}
          style={
            dark
              ? ({ "--ov-wipe-color": "var(--color-spot)" } as CSSProperties)
              : undefined
          }
        >
          {title}
        </h1>
        {intro ? (
          <p
            className={`mt-5 max-w-[64ch] text-base leading-relaxed sm:text-lg ${
              dark ? "text-[#F3EFE7]/75" : "text-[#4A423A]"
            }`}
          >
            {intro}
          </p>
        ) : null}
        {children}
      </div>
    </header>
  );
}
