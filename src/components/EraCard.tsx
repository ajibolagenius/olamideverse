import { ArrowRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import FavoriteButton from "@/components/fanzone/FavoriteButton";
import { accentChrome, accentText } from "@/lib/accents";
import type { Album, Era } from "@/lib/content";
import { OV_ICON_WEIGHT } from "@/lib/icons";

export default function EraCard({
  era,
  albums,
  showFavorite = false,
}: {
  era: Era;
  albums: Album[];
  showFavorite?: boolean;
}) {
  const chrome = accentChrome(era.accent);
  const labelColor = accentText(era.accent);

  return (
    <div className="ov-paste-up group border border-[#0E0D0C]/25 bg-white transition-colors hover:border-[#0E0D0C]">
      <div
        className="flex items-center justify-between border-b border-[#0E0D0C]/15 bg-[#F3EFE7] px-4 py-3 sm:px-5"
        style={{ borderLeft: `6px solid ${chrome.bg}` }}
      >
        <div className="flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.12em]">
          <span className="font-display text-xl text-[#0E0D0C]">
            {String(era.order).padStart(2, "0")}
          </span>
          <span className="text-[#4A423A]">· CHAPTER PLATE</span>
        </div>
        <span
          className="font-mono text-xs font-bold tracking-[0.06em] tabular-nums"
          style={{ color: labelColor }}
        >
          {era.years}
        </span>
      </div>
      <div className="px-4 py-5 sm:px-5">
        <h2 className="font-display text-display-md text-[#0E0D0C]">
          {era.title}
        </h2>
        <p className="mt-2.5 mb-4 max-w-[56ch] text-base leading-relaxed text-[#4A423A]">
          {era.thesis}
        </p>
        <div className={`flex flex-wrap gap-2 ${showFavorite ? "mb-4" : ""}`}>
          {albums.map((album) => (
            <Link
              key={album.slug}
              href={`/albums/${album.slug}`}
              className="border border-[#0E0D0C]/18 bg-[#FAF8F3] px-2 py-1 font-mono text-[0.68rem] text-[#4A423A] transition-colors hover:border-[#0E0D0C] hover:text-[#0E0D0C]"
            >
              <b className="font-bold text-[#0E0D0C]">{album.title}</b> · {album.year}
            </Link>
          ))}
        </div>
        {showFavorite ? (
          <FavoriteButton
            id={`era:${era.slug}`}
            label={era.title}
            kind="era"
            href={`/eras/${era.slug}`}
          />
        ) : null}
      </div>
      <div className="flex items-center justify-between border-t border-[#0E0D0C]/15 px-4 py-3 sm:px-5">
        <span className="font-mono text-[0.64rem] uppercase tracking-[0.1em] text-[#4A423A]">
          {albums.length} {albums.length === 1 ? "Release" : "Releases"}
        </span>
        <Link
          href={`/eras/${era.slug}`}
          className="ov-icon-inline inline-flex items-center gap-1.5 border border-[#0E0D0C] bg-[#0E0D0C] px-4 py-2 font-mono text-[0.68rem] font-bold tracking-[0.08em] text-[#F3EFE7] uppercase transition-colors hover:bg-[var(--color-spot)] hover:text-[var(--color-spot-ink)]"
        >
          Enter the era
          <ArrowRight className="ov-icon" size={14} weight={OV_ICON_WEIGHT} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
