"use client";

import { Play } from "@phosphor-icons/react";
import { usePlayer, type PlayerTrack } from "@/components/player/PlayerDock";

/** One-tap listen: opens the shared PlayerDock with an embed. No cue, no button. */
export default function PlayButton({
  cue,
  tone,
  label,
  onPlay,
  className = "",
}: {
  cue: PlayerTrack | null;
  tone: "dark" | "light";
  label?: string;
  onPlay?: () => void;
  className?: string;
}) {
  const { track, play } = usePlayer();
  if (!cue) return null;
  const playing = track?.id === cue.id;
  const base =
    tone === "dark"
      ? "border-studio-paper/40 text-studio-paper hover:border-studio-paper hover:bg-studio-paper hover:text-studio-ink"
      : "border-studio-ink bg-white text-studio-ink hover:bg-studio-ink hover:text-studio-paper";
  return (
    <button
      type="button"
      onClick={() => {
        play(cue);
        onPlay?.();
      }}
      aria-pressed={playing}
      aria-label={playing ? `Playing ${cue.title}` : `Play ${cue.title}`}
      className={`inline-flex min-h-11 max-w-full items-center gap-2 border-2 px-3 font-mono text-xs font-bold uppercase tracking-wider transition-[background-color,color,transform] active:scale-[0.97] motion-reduce:transform-none ${
        playing ? "border-studio-ink bg-studio-spot text-studio-ink" : base
      } ${className}`}
    >
      {playing ? (
        <span className="ov-eq" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : (
        <Play weight="fill" className="h-3.5 w-3.5 shrink-0" />
      )}
      <span className="truncate">{playing ? "Playing" : (label ?? `Play ${cue.title}`)}</span>
    </button>
  );
}
