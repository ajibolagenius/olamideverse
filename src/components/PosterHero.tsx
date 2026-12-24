import type { ReactNode } from "react";
import StudioHero from "@/components/studio/StudioHero";

/**
 * Legacy hero API, now drawn by StudioHero so every page shares the home
 * standard. `children` render as the hero's actions row.
 */
export default function PosterHero({
  kickerRight,
  eyebrow,
  title,
  intro,
  accent,
  onAccent,
  children,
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
    <StudioHero tag={eyebrow} kicker={kickerRight} title={title} intro={intro} spot={accent} spotInk={onAccent} actions={children} />
  );
}
