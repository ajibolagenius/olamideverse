"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import EmbedFrame from "@/components/EmbedFrame";
import {
  hasAnyEmbed,
  resolveEmbed,
  type EmbedBlock,
  type EmbedSource,
} from "@/lib/embeds";

export type PlayerTrack = EmbedSource & {
  id: string;
  title: string;
  subtitle?: string;
};

type PlayerApi = {
  track: PlayerTrack | null;
  toggle: (track: PlayerTrack) => void;
  play: (track: PlayerTrack) => void;
  stop: () => void;
};

const NOOP: PlayerApi = {
  track: null,
  toggle: () => {},
  play: () => {},
  stop: () => {},
};

const PlayerContext = createContext<PlayerApi>(NOOP);

export function usePlayer(): PlayerApi {
  return useContext(PlayerContext);
}

export default function PlayerProvider({
  blocks = [],
  children,
}: {
  blocks?: EmbedBlock[];
  children: React.ReactNode;
}) {
  const [track, setTrack] = useState<PlayerTrack | null>(null);

  const play = useCallback((next: PlayerTrack) => setTrack(next), []);
  const stop = useCallback(() => setTrack(null), []);
  const toggle = useCallback((next: PlayerTrack) => {
    setTrack((current) => (current?.id === next.id ? null : next));
  }, []);

  const api = useMemo<PlayerApi>(
    () => ({ track, toggle, play, stop }),
    [track, toggle, play, stop],
  );

  useEffect(() => {
    document.body.classList.toggle("ov-dock-open", Boolean(track));
    return () => document.body.classList.remove("ov-dock-open");
  }, [track]);

  const embed = resolveEmbed(track, blocks);

  return (
    <PlayerContext.Provider value={api}>
      {children}

      {track ? (
        <div
          role="region"
          data-tour="player-dock"
          id="ov-player-dock"
          aria-label="Now playing"
          className="ov-player-dock fixed inset-x-0 bottom-0 z-30 border-t border-[#F4EFE6]/30 bg-[#0E0D0C] text-[#F4EFE6] shadow-[0_-10px_30px_rgba(0,0,0,0.45)] sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[min(22rem,calc(100vw-2.5rem))] sm:border sm:border-[#F4EFE6]/30"
        >
          <div className="flex items-center justify-between border-b border-[#0E0D0C]/20 bg-[#F5B301] px-3 py-1 text-[#0E0D0C]">
            <span className="text-[0.65rem] font-bold uppercase tracking-[0.1em]">
              Now playing
            </span>
            <button
              type="button"
              onClick={stop}
              className="border border-[#0E0D0C] bg-[#0E0D0C] px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.06em] text-[#F4EFE6] transition-colors hover:bg-[#F4EFE6] hover:text-[#0E0D0C]"
            >
              Close
            </button>
          </div>

          <div className="p-3.5">
            <div aria-live="polite" aria-atomic="true">
              <p className="mb-1 truncate font-display text-lg leading-tight text-[#F4EFE6]">
                {track.title}
              </p>
              {track.subtitle ? (
                <p className="mb-3 truncate text-[0.7rem] tracking-[0.06em] uppercase text-[#F4EFE6]/65">
                  {track.subtitle}
                </p>
              ) : null}
              {hasAnyEmbed(track) ? (
                <EmbedFrame title={track.title} {...embed} provider="youtubemusic" />
              ) : (
                <div className="border border-dashed border-[#F4EFE6]/25 bg-[#161412] p-4 text-xs leading-relaxed text-[#F4EFE6]/70">
                  Documented in the catalogue — no stable embed ID yet. Nothing is
                  hosted here.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </PlayerContext.Provider>
  );
}
