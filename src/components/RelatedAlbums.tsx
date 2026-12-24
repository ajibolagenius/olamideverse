import Link from "next/link";
import AlbumCard from "@/components/AlbumCard";
import type { CollaboratorMatch } from "@/lib/collaborators";
import type { Album, Era } from "@/lib/content-schema";

export default function RelatedAlbums({
  sameEra,
  era,
  collaboratorMatches,
  showFavorites,
}: {
  sameEra: Album[];
  era: Era;
  collaboratorMatches: CollaboratorMatch[];
  showFavorites: boolean;
}) {
  if (sameEra.length === 0 && collaboratorMatches.length === 0) return null;

  return (
    <section className="bg-studio-paper px-4 pb-16 text-studio-ink sm:px-8">
      <div className="mx-auto max-w-7xl">
      {sameEra.length > 0 ? (
        <div className={collaboratorMatches.length > 0 ? "mb-10" : undefined}>
          <p className="mb-4 border-b border-studio-ink pb-3 font-mono text-xs uppercase tracking-[0.18em] text-studio-muted">More from {era.title}</p>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
            {sameEra.map((album) => (
              <AlbumCard key={album.slug} album={album} era={era} showFavorite={showFavorites} />
            ))}
          </div>
        </div>
      ) : null}

      {collaboratorMatches.length > 0 ? (
        <div>
          <p className="mb-4 border-b border-studio-ink pb-3 font-mono text-xs uppercase tracking-[0.18em] text-studio-muted">Also featuring</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {collaboratorMatches.map((match) => (
              <div key={match.name} className="border border-studio-ink/25 bg-white p-4">
                <p className="mb-2 font-display text-xl uppercase">{match.name}</p>
                <ul className="space-y-1.5">
                  {match.albums.map((album) => (
                    <li key={album.slug} className="text-sm">
                      <Link
                        href={`/albums/${album.slug}`}
                        className="font-semibold underline decoration-studio-spot decoration-2 underline-offset-4 hover:text-studio-muted"
                      >
                        {album.title}
                      </Link>
                      <span className="ml-1.5 font-mono text-xs text-studio-muted">· {album.year}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      </div>
    </section>
  );
}
