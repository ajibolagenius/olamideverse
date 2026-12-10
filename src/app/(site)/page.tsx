import HomeMonograph, {
  type PlayableSlangItem,
  type ShelfAlbumItem,
  type SteppedEraSummary,
} from "@/components/HomeMonograph";
import OnThisDay from "@/components/OnThisDay";
import type { TurntableCue } from "@/components/anatomy/DirectDriveTurntable";
import type { PlayerTrack } from "@/components/player/PlayerDock";
import { buildAnniversaries, getOnThisDay } from "@/lib/anniversaries";
import {
  ALBUM_TYPE_LABEL,
  dedupeSongs,
  getAlbums,
  getEras,
  getSlang,
  getSongs,
  type Song,
} from "@/lib/content";
import { hasAnyEmbed } from "@/lib/embeds";

export const revalidate = 3600;

function toPlayerTrack(song: Song): PlayerTrack {
  return {
    id: song.id,
    title: song.title,
    subtitle: song.artists ?? undefined,
    spotifyTrackId: song.spotifyTrackId,
    youtubeId: song.youtubeId,
    appleMusicId: song.appleMusicId,
    audiomackUrl: song.audiomackUrl,
  };
}

export default async function Home() {
  const [eras, allAlbums, rawSongs, slangTerms] = await Promise.all([
    getEras(),
    getAlbums(),
    getSongs(),
    getSlang(),
  ]);

  const songs = dedupeSongs(rawSongs);
  const upstart = eras[0]!;
  const onThisDay = getOnThisDay(buildAnniversaries(allAlbums, eras), new Date());
  const erasBySlug = new Map(eras.map((e) => [e.slug, e]));
  const songsById = new Map(songs.map((s) => [s.id, s]));

  // Match each era's turntable cue to a verified playable cut for 1-click audition (Idea #1)
  const turntableCues: TurntableCue[] = eras.map((era) => {
    const eraAlbums = allAlbums.filter((a) => a.era === era.slug);
    const flagship = eraAlbums[eraAlbums.length - 1] ?? allAlbums[0]!;
    const trackCount = eraAlbums.reduce((sum, a) => sum + a.tracklist.length, 0);
    const sampleSong =
      songs.find(
        (s) =>
          s.era === era.slug &&
          s.status === "verified" &&
          hasAnyEmbed(s) &&
          Boolean(s.spotifyTrackId || s.youtubeId),
      ) ??
      songs.find((s) => s.era === era.slug && hasAnyEmbed(s)) ??
      null;

    return {
      slug: era.slug,
      order: era.order,
      title: era.title,
      years: era.years,
      flagshipTitle: flagship?.title ?? era.title,
      flagshipSlug: flagship?.slug ?? "rapsodi",
      flagshipYear: flagship?.year ?? 2011,
      trackCount,
      albumsCount: eraAlbums.length,
      thesis: era.thesis,
      sampleTrack: sampleSong ? toPlayerTrack(sampleSong) : null,
    };
  });

  const shelfAlbums: ShelfAlbumItem[] = allAlbums.map((album) => {
    const era = erasBySlug.get(album.era) ?? upstart;
    return {
      slug: album.slug,
      title: album.title,
      year: album.year,
      eraTitle: era.title,
      eraOrder: era.order,
      typeLabel: ALBUM_TYPE_LABEL[album.type],
      trackCount: album.tracklist.length,
      producer: album.producer,
    };
  });

  const steppedEras: SteppedEraSummary[] = eras.map((era) => {
    const eraAlbums = allAlbums.filter((a) => a.era === era.slug);
    return {
      slug: era.slug,
      order: era.order,
      title: era.title,
      years: era.years,
      thesis: era.thesis,
      albumsCount: eraAlbums.length,
      trackCount: eraAlbums.reduce((sum, a) => sum + a.tracklist.length, 0),
    };
  });

  const featuredSongs = [
    songs.find((s) => s.title.toLowerCase().includes("eni duro")),
    songs.find((s) => s.title.toLowerCase().includes("durosoke")),
    songs.find((s) => s.title.toLowerCase().includes("bobo")),
    songs.find((s) => s.title.toLowerCase().includes("infinity")),
    songs.find((s) => s.title.toLowerCase().includes("100")),
  ]
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .slice(0, 5);

  const essentialCuts =
    featuredSongs.length >= 4
      ? featuredSongs
      : songs.filter((s) => s.status === "verified").slice(0, 5);

  // Resolve playable carrier tracks for Street Lingo (Idea #3)
  const slangHighlights: PlayableSlangItem[] = slangTerms.slice(0, 4).map((term) => {
    const normalizedTitle = term.songTitle.toLowerCase();
    const matched =
      (term.songId ? songsById.get(term.songId) : undefined) ??
      songs.find(
        (s) =>
          s.title.toLowerCase() === normalizedTitle && hasAnyEmbed(s),
      ) ??
      songs.find(
        (s) =>
          s.title.toLowerCase().includes(normalizedTitle) && hasAnyEmbed(s),
      ) ??
      null;

    return {
      term,
      carrierTrack: matched && hasAnyEmbed(matched) ? toPlayerTrack(matched) : null,
    };
  });

  return (
    <>
      <HomeMonograph
        cues={turntableCues}
        shelfAlbums={shelfAlbums}
        eras={steppedEras}
        featuredSongs={essentialCuts}
        slangHighlights={slangHighlights}
        stats={{
          erasCount: eras.length,
          albumsCount: allAlbums.length,
          songsCount: songs.length,
          slangCount: slangTerms.length,
        }}
      />

      <OnThisDay result={onThisDay} />
    </>
  );
}
