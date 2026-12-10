import type { Metadata } from "next";
import Link from "next/link";
import MonochromeAnatomyLab, {
  type LabDiagramEdge,
  type LabDiagramNode,
  type LabEmbedMetrics,
  type LabEraSummary,
  type LabVerificationTiers,
} from "@/components/lab/MonochromeAnatomyLab";
import { getAlbums, getEras, getInfluenceGraph, getSongs, type Song } from "@/lib/content";

export const metadata: Metadata = {
  title: "Monochrome Editorial & Isometric Anatomy · Lab · OlamideVerse",
  description:
    "Prototype 07 exploring monochrome editorial typography, truth-first isometric hardware models, and orthogonal dynasty schematics.",
};

function pickTierSamples(songs: Song[], status: Song["status"]) {
  // Prefer newest entries with rich artist/note metadata so readers see recognizable cuts
  const matching = [...songs]
    .filter((s) => s.status === status)
    .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));

  return matching.slice(0, 3).map((s) => ({
    id: s.id,
    title: s.title,
    year: s.year,
    artists: s.artists,
    type: s.type,
  }));
}

export default async function MonochromeAnatomyLabPage() {
  const [eras, albums, songs, graph] = await Promise.all([
    getEras(),
    getAlbums(),
    getSongs(),
    getInfluenceGraph(),
  ]);

  const eraSummaries: LabEraSummary[] = eras.map((era) => {
    const eraAlbums = albums.filter((a) => a.era === era.slug);
    return {
      slug: era.slug,
      title: era.title,
      years: era.years,
      order: era.order,
      thesis: era.thesis,
      pullQuote: era.pullQuote,
      momentsCount: era.moments.length,
      albumsCount: eraAlbums.length,
      trackCount: eraAlbums.reduce((sum, alb) => sum + alb.tracklist.length, 0),
      albumTitles: eraAlbums.map((a) => `${a.title} (${a.year})`),
    };
  });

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
  const catalogEntryCount = songs.length - albumTrackCount;

  const embedMetrics: LabEmbedMetrics = {
    spotifyCount,
    youtubeCount,
    audiomackCount,
    multiProviderCount,
    playableCount,
    totalSongs: songs.length,
    albumTrackCount,
    catalogEntryCount,
  };

  const total = Math.max(songs.length, 1);
  const verifiedCount = songs.filter((s) => s.status === "verified").length;
  const documentedCount = songs.filter((s) => s.status === "documented").length;
  const loreCount = songs.filter((s) => s.status === "lore").length;

  const verificationTiers: LabVerificationTiers = {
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

  const stats = {
    totalEras: eras.length,
    totalAlbums: albums.length,
    totalSongs: songs.length,
    verifiedSongs: verifiedCount,
    influenceNodes: graph.nodes.length,
    influenceEdges: graph.edges.length,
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
  const diagramNodes: LabDiagramNode[] = graph.nodes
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
  const diagramEdges: LabDiagramEdge[] = graph.edges
    .filter((e) => presentIds.has(e.from) && presentIds.has(e.to))
    .map((e) => ({
      from: e.from,
      to: e.to,
      label: e.label ?? "link",
    }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 border-b-2 border-ink pb-6">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-widest text-ink-soft">
          <span className="border border-ink bg-danfo px-2 py-0.5 font-bold text-ink">
            PROTOTYPE 07
          </span>
          <span>TRUTH-FIRST ANATOMY &amp; DYNASTY SCHEMATIC</span>
        </div>
        <h1 className="mt-3 font-display text-display-lg uppercase leading-none tracking-tight text-ink">
          Monochrome &amp; Isometric Anatomy
        </h1>
        <p className="mt-2 max-w-3xl text-base text-ink-soft">
          Every isometric component and schematic edge below is driven 1:1 by real{" "}
          <code className="border border-ink/20 bg-white px-1.5 py-0.5 font-mono text-xs text-ink">
            content/
          </code>{" "}
          records and{" "}
          <code className="border border-ink/20 bg-white px-1.5 py-0.5 font-mono text-xs text-ink">
            resolveEmbed()
          </code>{" "}
          logic—zero arbitrary decorative shapes.
        </p>
      </div>

      <MonochromeAnatomyLab
        eras={eraSummaries}
        stats={stats}
        embedMetrics={embedMetrics}
        verificationTiers={verificationTiers}
        diagram={{ nodes: diagramNodes, edges: diagramEdges }}
      />

      {/* Footer Nav */}
      <div className="mt-16 flex items-center justify-between border-t-2 border-ink pt-6">
        <Link
          href="/lab"
          className="border-2 border-ink bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink shadow-paste-sm transition-all hover:shadow-paste"
        >
          ← Back to Lab Index
        </Link>
        <span className="font-mono text-xs uppercase text-ink-muted">
          Prototype 07: Monochrome &amp; Anatomy
        </span>
      </div>
    </div>
  );
}
