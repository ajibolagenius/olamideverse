import type { Metadata } from "next";
import Studio2027Prototype, {
  type StudioAlbum,
  type StudioDiagramEdge,
  type StudioDiagramNode,
  type StudioEmbedMetrics,
  type StudioEra,
  type StudioVerificationTiers,
} from "@/components/lab/Studio2027Prototype";
import {
  getAlbums,
  getEras,
  getInfluenceGraph,
  getSlang,
  getSongs,
  type Song,
} from "@/lib/content";
import { ALBUM_COVERS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "2027 Studio Monograph & Anatomy · Lab · OlamideVerse",
  description:
    "Prototype 09 uniting Prototype 07's truth-first isometric anatomy and orthogonal dynasty schematic with Prototype 08's 2027 record sleeve monograph.",
};

function pickTierSamples(songs: Song[], status: Song["status"]) {
  return [...songs]
    .filter((s) => s.status === status)
    .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title))
    .slice(0, 3)
    .map((s) => ({
      id: s.id,
      title: s.title,
      year: s.year,
      artists: s.artists,
      type: s.type,
    }));
}

export default async function Studio2027LabPage() {
  const [eras, albums, songs, graph, slang] = await Promise.all([
    getEras(),
    getAlbums(),
    getSongs(),
    getInfluenceGraph(),
    getSlang(),
  ]);

  const studioEras: StudioEra[] = eras.map((era) => {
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
      albumTitles: eraAlbums.map((a) => `${a.title} (${a.year})`),
      flagshipAlbumSlug: flagship?.slug ?? "time-and-space",
      flagshipAlbumTitle: flagship?.title ?? era.title,
      flagshipYear: flagship?.year ?? 2026,
      flagshipCover: flagship ? (ALBUM_COVERS[flagship.slug] ?? null) : null,
      firstMomentBody: firstMoment
        ? `${firstMoment.year} — ${firstMoment.body}`
        : era.thesis,
    };
  });

  const studioAlbums: StudioAlbum[] = [...albums]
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

  const spotifyCount = songs.filter((s) => Boolean(s.spotifyTrackId)).length;
  const youtubeCount = songs.filter((s) => Boolean(s.youtubeId)).length;
  const audiomackCount = songs.filter((s) => Boolean(s.audiomackUrl)).length;
  const multiProviderCount = songs.filter((s) => {
    const count =
      Number(Boolean(s.spotifyTrackId)) +
      Number(Boolean(s.youtubeId)) +
      Number(Boolean(s.audiomackUrl));
    return count >= 2;
  }).length;
  const playableCount = songs.filter((s) =>
    Boolean(s.spotifyTrackId || s.youtubeId || s.audiomackUrl),
  ).length;
  const albumTrackCount = songs.filter((s) => s.type === "album-track").length;

  const embedMetrics: StudioEmbedMetrics = {
    spotifyCount,
    youtubeCount,
    audiomackCount,
    multiProviderCount,
    playableCount,
    totalSongs: songs.length,
    albumTrackCount,
    catalogEntryCount: songs.length - albumTrackCount,
  };

  const total = Math.max(songs.length, 1);
  const verifiedCount = songs.filter((s) => s.status === "verified").length;
  const documentedCount = songs.filter((s) => s.status === "documented").length;
  const loreCount = songs.filter((s) => s.status === "lore").length;

  const verificationTiers: StudioVerificationTiers = {
    verified: {
      count: verifiedCount,
      pct: Math.round((verifiedCount / total) * 100),
      samples: pickTierSamples(songs, "verified"),
    },
    documented: {
      count: documentedCount,
      pct: Math.round((documentedCount / total) * 100),
      samples: pickTierSamples(songs, "documented"),
    },
    lore: {
      count: loreCount,
      pct: Math.round((loreCount / total) * 100),
      samples: pickTierSamples(songs, "lore"),
    },
  };

  const curatedIds = [
    "id-cabasa",
    "dagrin",
    "yoruba-street",
    "empire",
    "eskeez",
    "olamide",
    "lil-kesh",
    "adekunle-gold",
    "temmie-ovwasa",
    "fireboy",
    "asake",
    "pheelz",
    "young-jonn",
    "wizkid",
    "phyno",
    "zlatan",
  ];
  const curatedSet = new Set(curatedIds);
  const diagramNodes: StudioDiagramNode[] = graph.nodes
    .filter((n) => curatedSet.has(n.id))
    .map((n) => ({
      id: n.id,
      name: n.name,
      role: n.role,
      blurb: n.blurb,
      signedYear: n.signedYear,
      departedYear: n.departedYear,
      alumni: n.alumni,
      eraSlug: n.eraSlug,
    }));
  const presentIds = new Set(diagramNodes.map((n) => n.id));
  const diagramEdges: StudioDiagramEdge[] = graph.edges
    .filter((e) => presentIds.has(e.from) && presentIds.has(e.to))
    .map((e) => ({
      from: e.from,
      to: e.to,
      label: e.label ?? "link",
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

  const studioSlang = slang.slice(0, 8).map((item) => ({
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
    verifiedSongs: verifiedCount,
    influenceNodes: graph.nodes.length,
    influenceEdges: graph.edges.length,
  };

  return (
    <Studio2027Prototype
      eras={studioEras}
      albums={studioAlbums}
      embedMetrics={embedMetrics}
      verificationTiers={verificationTiers}
      diagram={{ nodes: diagramNodes, edges: diagramEdges }}
      latestSongs={latestSongs}
      slang={studioSlang}
      stats={stats}
    />
  );
}
