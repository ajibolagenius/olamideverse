import HomeMonograph, {
  type ShelfAlbumItem,
  type SteppedEraSummary,
} from "@/components/HomeMonograph";
import OnThisDay from "@/components/OnThisDay";
import type { TurntableCue } from "@/components/anatomy/DirectDriveTurntable";
import { buildAnniversaries, getOnThisDay } from "@/lib/anniversaries";
import {
  ALBUM_TYPE_LABEL,
  dedupeSongs,
  getAlbums,
  getEras,
  getSlang,
  getSongs,
} from "@/lib/content";

export const revalidate = 3600;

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

  const turntableCues: TurntableCue[] = eras.map((era) => {
    const eraAlbums = allAlbums.filter((a) => a.era === era.slug);
    const flagship = eraAlbums[eraAlbums.length - 1] ?? allAlbums[0]!;
    const trackCount = eraAlbums.reduce((sum, a) => sum + a.tracklist.length, 0);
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

  return (
    <>
      <HomeMonograph
        cues={turntableCues}
        shelfAlbums={shelfAlbums}
        eras={steppedEras}
        featuredSongs={essentialCuts}
        slangHighlights={slangTerms.slice(0, 4)}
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
