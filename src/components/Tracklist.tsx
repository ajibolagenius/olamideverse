"use client";

import { useMemo } from "react";
import EmbedFrame from "./EmbedFrame";
import PlaylistButton from "@/components/fanzone/PlaylistButton";
import { usePlayer } from "@/components/player/PlayerDock";
import { hasAnyEmbed, resolveEmbed, type EmbedBlock } from "@/lib/embeds";
import type { KeyBar, Track } from "@/lib/content-schema";

function slugifyTrack(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Key bar titles carry the track in quotes, sometimes with a credit tail —
 * `"Confam Ni" (ft. Wizkid)`. Pull the quoted part so a bar can be paired
 * with the track that's playing; bars that don't name a track simply never
 * light up.
 */
function keyBarTrackSlug(title: string): string | null {
  const quoted = title.match(/"([^"]+)"/);
  return quoted ? slugifyTrack(quoted[1]) : null;
}

/**
 * The whole tracklist section: track rows and a shared "now playing" embed
 * frame on the left, a sticky rail of key bars + credits on the right.
 * Defaults to the album Spotify player when present; selecting a track with
 * its own embed ID switches to that track, and tracks without IDs keep the
 * album player loaded. The rail lives here rather than on the album page
 * because highlighting the playing track's key bar needs the player state.
 */
export default function Tracklist({
  tracks,
  albumSlug,
  albumTitle,
  albumYear,
  spotifyAlbumId,
  keyBars = [],
  credits,
  showPlaylist = false,
  blocks = [],
}: {
  tracks: Track[];
  albumSlug: string;
  albumTitle: string;
  albumYear: number;
  spotifyAlbumId?: string;
  /** Album key bars — the one naming the playing track lights up in the rail. */
  keyBars?: KeyBar[];
  /** Credits paragraph, pinned under the key bars in the same rail. */
  credits?: string;
  showPlaylist?: boolean;
  blocks?: EmbedBlock[];
}) {
  const player = usePlayer();
  const albumBlocked =
    !!spotifyAlbumId &&
    resolveEmbed({ spotifyTrackId: spotifyAlbumId }, blocks).removed;

  /** Stable id for the shared dock — trackSchema has no id of its own. */
  const trackId = (track: Track) =>
    `${albumSlug}--${track.num}--${slugifyTrack(track.title)}`;

  // The dock is the player now, so "now playing" is whatever it holds — but
  // only if that track belongs to this album, or every album page would
  // light up a row for a song playing from somewhere else.
  const nowPlaying =
    tracks.find((t) => player.track?.id === trackId(t)) ?? null;

  const playTrack = (track: Track) => {
    if (!hasAnyEmbed(track)) return;

    player.toggle({
      id: trackId(track),
      title: track.title,
      subtitle: albumTitle,
      spotifyTrackId: track.spotifyTrackId,
      youtubeId: track.youtubeId,
      appleMusicId: track.appleMusicId,
      audiomackUrl: track.audiomackUrl,
    });
  };


  // The bar naming the playing track lights up where it already sits — moving
  // it next to the player instead would make bars jump around on every skip.
  const activeKeyBar = useMemo(() => {
    if (!nowPlaying) return undefined;
    const slug = slugifyTrack(nowPlaying.title);
    return keyBars.find((kb) => keyBarTrackSlug(kb.title) === slug);
  }, [keyBars, nowPlaying]);

  return (
    <div className="grid gap-11 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
      <div>
        <ol className="border-t border-[#0E0D0C]/20">
          {tracks.map((track) => {
            const active = nowPlaying?.num === track.num;
            return (
              <li
                key={track.num}
                className={`flex items-center gap-3 border-b border-[#0E0D0C]/15 px-2 py-2.5 transition-colors ${
                  active ? "bg-white" : "hover:bg-[#E4DDD0]/50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => playTrack(track)}
                  aria-pressed={active}
                  className="flex flex-1 items-center gap-4 py-1 text-left"
                >
                  <span
                    className={`font-display w-7 text-lg tabular-nums ${
                      active ? "text-[var(--color-spot-on-light)]" : "text-[#4A423A]"
                    }`}
                  >
                    {String(track.num).padStart(2, "0")}
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold text-[#0E0D0C]">{track.title}</span>
                    {track.note ? (
                      <small className="block font-mono text-[0.68rem] tracking-[0.06em] uppercase text-[#4A423A]">
                        {track.note}
                      </small>
                    ) : null}
                  </span>
                </button>
                {showPlaylist ? (
                  <PlaylistButton
                    trackId={`track:${albumSlug}:${slugifyTrack(track.title)}`}
                    title={track.title}
                    subtitle={`${albumTitle} · ${albumYear}`}
                  />
                ) : null}
                <button
                  type="button"
                  onClick={() => playTrack(track)}
                  aria-label={
                    hasAnyEmbed(track) || spotifyAlbumId
                      ? `Play ${track.title}`
                      : `${track.title} — player not available yet`
                  }
                  className={`grid size-8 flex-shrink-0 place-items-center border border-[#0E0D0C] transition-colors ${
                    active
                      ? "bg-[#0E0D0C] text-[var(--color-spot)]"
                      : "bg-[var(--color-spot)] text-[var(--color-spot-ink)] hover:bg-[#0E0D0C] hover:text-[var(--color-spot)]"
                  }`}
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="size-2.5 fill-current"
                    aria-hidden
                  >
                    <path d="M3 1l11 7-11 7z" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-5">
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {nowPlaying
              ? `Now playing ${nowPlaying.title}`
              : "Select a track to load its player."}
          </p>
          <div>
            {/* Track playback lives in the site-wide dock so it survives
                navigation; this pane keeps the album player, which is the
                album's own record rather than a single track. It yields to
                the dock while a track is loaded — two mounted players would
                mean two things playing at once. */}
            {spotifyAlbumId && !nowPlaying ? (
              <EmbedFrame
                title={albumTitle}
                spotifyId={spotifyAlbumId}
                spotifyType="album"
                removed={albumBlocked}
              />
            ) : (
              <div className="border-2 border-dashed border-ink-soft p-6 text-center text-sm text-ink-soft">
                {nowPlaying
                  ? `"${nowPlaying.title}" is playing in the dock — it keeps going as you read on.`
                  : "Select a track to load its player."}
              </div>
            )}
          </div>
        </div>
      </div>

      {keyBars.length > 0 || credits ? (
        <aside className="flex flex-col gap-5 lg:sticky lg:top-28">
          {keyBars.length > 0 ? (
            <p className="-mb-1.5 text-[0.8rem] tracking-[0.14em] uppercase text-ink-soft">
              Key bars
            </p>
          ) : null}
          {keyBars.map((kb) => {
            const playing = kb === activeKeyBar;
            return (
              <div
                key={kb.title}
                className={`border-l-6 pl-4 transition-colors ${
                  playing
                    ? "border-danfo bg-danfo-tint/40 py-2"
                    : "border-oxide"
                }`}
              >
                <h3 className="mb-1.5 flex flex-wrap items-baseline gap-2 text-sm font-bold tracking-[0.04em] uppercase">
                  {kb.title}
                  {playing ? (
                    <span className="text-[0.65rem] font-bold tracking-[0.1em] text-oxide">
                      Now playing
                    </span>
                  ) : null}
                </h3>
                <p className="text-[0.95rem] leading-relaxed text-ink-soft">
                  {kb.body}
                </p>
              </div>
            );
          })}
          {credits ? (
            <div className="ov-paste-up border-3 border-ink bg-white p-[18px] shadow-paste-sm">
              <h3 className="mb-2.5 text-xs font-bold tracking-[0.06em] uppercase">
                Credits
              </h3>
              <p className="text-[0.9rem] leading-relaxed text-ink-soft">
                {credits}
              </p>
            </div>
          ) : null}
        </aside>
      ) : null}
    </div>
  );
}
