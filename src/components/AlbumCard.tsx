import Link from "next/link";
import CoverArt from "./CoverArt";
import { accentText } from "@/lib/accents";
import { ALBUM_TYPE_LABEL, type Album, type Era } from "@/lib/content-schema";
import FavoriteButton from "@/components/fanzone/FavoriteButton";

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
  const labelColor = accentText(era.accent);
  return (
    <div className="ov-paste-up group relative">
      {/* Subtle 12-inch vinyl disc edge peeking out on hover */}
      <div
        className="pointer-events-none absolute -right-2 top-4 bottom-12 hidden w-20 rounded-full border border-[#0E0D0C] bg-[#0E0D0C] transition-transform duration-300 group-hover:translate-x-2.5 sm:block"
        style={{
          background:
            "radial-gradient(circle, #24201C 30%, #0E0D0C 31%, #24201C 60%, #0E0D0C 61%)",
        }}
        aria-hidden="true"
      />

      {showFavorite ? (
        <div className="absolute top-1.5 right-1.5 z-20">
          <FavoriteButton
            id={`album:${album.slug}`}
            label={album.title}
            kind="album"
            href={`/albums/${album.slug}`}
          />
        </div>
      ) : null}

      <Link
        href={`/albums/${album.slug}`}
        className={`relative z-10 block border bg-white transition-all duration-200 group-hover:-translate-y-0.5 ${
          flagship
            ? "border-[#0E0D0C] shadow-[4px_4px_0_var(--color-ink)]"
            : "border-[#0E0D0C]/25 group-hover:border-[#0E0D0C] group-hover:shadow-[3px_3px_0_var(--color-ink)]"
        }`}
      >
        {/* Crisp Monograph Catalog Stamp */}
        <div className="flex items-center justify-between border-b border-[#0E0D0C]/15 bg-[#F3EFE7] px-3 py-1.5 font-mono text-[0.62rem] font-bold uppercase tracking-[0.1em] text-[#4A423A]">
          <span>{ALBUM_TYPE_LABEL[album.type]}</span>
          <span className="tabular-nums text-[#0E0D0C]">{album.year}</span>
        </div>

        <CoverArt
          title={album.title}
          slug={album.slug}
          accent={era.accent}
          priority={priority}
        />

        <div className="flex items-center justify-between border-t border-[#0E0D0C]/15 bg-white px-3 py-2.5 text-sm">
          <span className="font-display truncate tracking-wide uppercase text-[#0E0D0C]">
            {album.title}
          </span>
          <span
            className="ml-2 shrink-0 font-mono text-[0.65rem] font-bold uppercase"
            style={{ color: labelColor }}
          >
            {era.title}
          </span>
        </div>
      </Link>
    </div>
  );
}
