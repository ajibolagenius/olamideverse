import Link from "next/link";
import CoverArt from "./CoverArt";
import { accentText } from "@/lib/accents";
import { ALBUM_TYPE_LABEL, type Album, type Era } from "@/lib/content-schema";
import FavoriteButton from "@/components/fanzone/FavoriteButton";

/** Square sleeve card in the studio style: cover, hairline, title and catalogue line. */
export default function AlbumCard({
  album,
  era,
  showFavorite = false,
  priority = false,
  flagship = false,
}: {
  album: Album;
  era: Era;
  showFavorite?: boolean;
  priority?: boolean;
  flagship?: boolean;
}) {
  return (
    <div className="group relative">
      {showFavorite ? (
        <div className="absolute top-2 right-2 z-20">
          <FavoriteButton id={`album:${album.slug}`} label={album.title} kind="album" href={`/albums/${album.slug}`} />
        </div>
      ) : null}
      <Link
        href={`/albums/${album.slug}`}
        className={`block border bg-white transition-[transform,box-shadow,border-color] duration-200 group-hover:-translate-y-0.5 group-hover:border-studio-ink group-hover:shadow-[4px_4px_0_var(--color-studio-ink)] motion-reduce:transform-none ${
          flagship ? "border-studio-ink shadow-[4px_4px_0_var(--color-studio-spot)]" : "border-studio-ink/25"
        }`}
      >
        <CoverArt title={album.title} slug={album.slug} accent={era.accent} className="aspect-square" priority={priority} />
        <div className="border-t border-studio-ink/15 px-3 py-3">
          <p className="truncate font-display text-xl uppercase leading-none text-studio-ink">{album.title}</p>
          <p className="mt-1.5 flex flex-col gap-0.5 font-mono sm:flex-row sm:items-center sm:justify-between sm:gap-2 text-[0.65rem] uppercase tracking-wider text-studio-muted">
            <span>
              {ALBUM_TYPE_LABEL[album.type]} · {album.year}
            </span>
            <span className="truncate font-bold" style={{ color: accentText(era.accent) }}>
              {era.title}
            </span>
          </p>
        </div>
      </Link>
    </div>
  );
}
