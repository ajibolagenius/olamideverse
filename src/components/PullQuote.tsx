import type { ReactNode } from "react";
import { ACCENTS, type AccentName } from "@/lib/accents";

/** Splits `text` on the first occurrence of `highlight`, marking it in the accent. */
function withHighlight(text: string, highlight: string | undefined, color: string): ReactNode {
  if (!highlight) return text;
  const i = text.indexOf(highlight);
  if (i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <span style={{ color }}>{highlight}</span>
      {text.slice(i + highlight.length)}
    </>
  );
}

export default function PullQuote({
  children,
  text,
  highlight,
  cite,
  accent = "oxide",
  tone = "light",
}: {
  children?: ReactNode;
  text?: string;
  highlight?: string;
  cite?: string;
  accent?: AccentName;
  tone?: "light" | "dark";
}) {
  const a = ACCENTS[accent];
  const dark = tone === "dark";
  // Dark accents are unreadable on ink; light ones on paper — pick the legible stop.
  const color = dark ? (a.onSolid === "#181410" ? a.solid : a.tint) : a.onSolid === "#181410" ? a.gradient[1] : a.solid;
  return (
    <figure className="my-6 border-l-2 pl-5 sm:pl-8" style={{ borderColor: color }}>
      <blockquote className="max-w-[24ch] font-display text-[clamp(2rem,5vw,3.75rem)] uppercase leading-[0.95]">
        {text ? withHighlight(text, highlight, color) : children}
      </blockquote>
      {cite ? (
        <figcaption className={`mt-4 font-mono text-xs uppercase tracking-[0.14em] ${dark ? "text-studio-paper/60" : "text-studio-muted"}`}>
          {cite}
        </figcaption>
      ) : null}
    </figure>
  );
}
