import type { ReactNode } from "react";

/** A home-style section: numbered mono kicker, Anton title, hairline rule, optional action. */
export default function StudioSection({
  index,
  kicker,
  title,
  action,
  tone = "light",
  id,
  children,
  className = "",
}: {
  index?: string;
  kicker: string;
  title?: ReactNode;
  action?: ReactNode;
  tone?: "light" | "dark";
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <section
      id={id}
      className={`scroll-mt-20 px-4 py-14 sm:px-8 lg:py-20 ${dark ? "bg-studio-ink text-studio-paper" : "bg-studio-paper text-studio-ink"} ${className}`}
    >
      <div className="mx-auto max-w-7xl">
        <div className={`mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-5 ${dark ? "border-studio-paper/25" : "border-studio-ink"}`}>
          <div>
            <p className={`font-mono text-xs uppercase tracking-[0.18em] ${dark ? "text-studio-paper/60" : "text-studio-muted"}`}>
              {index ? `${index} · ` : ""}
              {kicker}
            </p>
            {title ? <h2 className="mt-2 font-display text-[clamp(2rem,5vw,3.5rem)] uppercase leading-none">{title}</h2> : null}
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
}
