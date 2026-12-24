import type { ReactNode } from "react";
import StudioHero from "@/components/studio/StudioHero";

/** Legacy header API for utility pages, drawn by StudioHero. */
export default function PageHeader({
  kicker,
  title,
  intro,
  children,
}: {
  kicker?: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  dark?: boolean;
}) {
  return <StudioHero tag={kicker ?? "OlamideVerse"} title={title} intro={intro} actions={children} />;
}
