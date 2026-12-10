import type { Metadata } from "next";
import Vision2027Landing, {
  type VisionAlbum,
  type VisionEra,
} from "@/components/lab/Vision2027Landing";
import {
  getAlbums,
  getEras,
  getInfluenceGraph,
  getSlang,
  getSongs,
} from "@/lib/content";
import { ALBUM_COVERS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "2027 Record Monograph · Lab · OlamideVerse",
  description:
    "Prototype 08: Record Sleeve & Broadcast Monograph 2027 — interactive pull-out vinyl hero, 16-release gatefold spine shelf, ScrollTrigger era monograph, and Yoruba type specimen.",
};

export default async function Vision2027LabPage() {
  const [eras, albums, songs, graph, slang] = await Promise.all([
    getEras(),
    getAlbums(),
    getSongs(),
    getInfluenceGraph(),
    getSlang(),
  ]);

  const visionEras: VisionEra[] = eras.map((era) => {
    const eraAlbums = albums.filter((a) => a.era === era.slug);
    const flagship = eraAlbums[eraAlbums.length - 1] ?? eraAlbums[0];
    const firstMoment = era.moments[0];
    return {
      slug: era.slug,
      title: era.title,
      years: era.years,
      order: era.order,
      thesis: era.thesis,
      pullQuote: era.pullQuote,
      momentsCount: era.moments.length,
      albumsCount: eraAlbums.length,
      trackCount: eraAlbums.reduce((sum, a) => sum + a.tracklist.length, 0),
      flagshipAlbumSlug: flagship?.slug ?? "time-and-space",
      flagshipAlbumTitle: flagship?.title ?? era.title,
      flagshipYear: flagship?.year ?? 2026,
      flagshipCover: flagship ? (ALBUM_COVERS[flagship.slug] ?? null) : null,
      firstMomentBody: firstMoment
        ? `${firstMoment.year} — ${firstMoment.body}`
        : era.thesis,
    };
  });

  // Chronological order 2011 -> 2026 for physical record spine sequence OV-01..OV-16
  const visionAlbums: VisionAlbum[] = [...albums]
    .sort((a, b) => a.year - b.year || a.title.localeCompare(b.title))
    .map((album, idx) => ({
      catalogCode: `OV-${String(idx + 1).padStart(2, "0")}`,
      slug: album.slug,
      title: album.title,
      year: album.year,
      era: album.era,
      type: album.type,
      trackCount: album.tracklist.length,
      cover: ALBUM_COVERS[album.slug] ?? null,
    }));

  const latestSongs = [...songs]
    .filter((s) => s.type !== "album-track" && s.type !== "snippet")
    .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title))
    .slice(0, 6)
    .map((s) => ({
      id: s.id,
      title: s.title,
      artists: s.artists,
      year: s.year,
      type: s.type,
    }));

  const visionSlang = slang.slice(0, 8).map((item) => ({
    id: item.id,
    term: item.term,
    phonetic: item.phonetic,
    literal: item.literal,
    meaning: item.meaning,
    songTitle: item.songTitle,
    year: item.year,
  }));

  const stats = {
    totalEras: eras.length,
    totalAlbums: albums.length,
    totalSongs: songs.length,
    verifiedSongs: songs.filter((s) => s.status === "verified").length,
    spotifyCount: songs.filter((s) => Boolean(s.spotifyTrackId)).length,
    youtubeCount: songs.filter((s) => Boolean(s.youtubeId)).length,
    influenceNodes: graph.nodes.length,
    influenceEdges: graph.edges.length,
  };

  return (
    <Vision2027Landing
      eras={visionEras}
      albums={visionAlbums}
      latestSongs={latestSongs}
      slang={visionSlang}
      stats={stats}
    />
  );
}
