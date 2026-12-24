import { ArrowRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { accentChrome } from "@/lib/accents";
import type { Era } from "@/lib/content";
import { OV_ICON_WEIGHT } from "@/lib/icons";

export default function NextChapterCta({ nextEra }: { nextEra: Era }) {
  const chrome = accentChrome(nextEra.accent);
  return (
    <section className="bg-studio-ink px-4 py-14 text-studio-paper sm:px-8">
      <Link
        href={`/eras/${nextEra.slug}`}
        className="group mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 border-t border-studio-paper/25 pt-8"
      >
        <span>
          <span className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] text-studio-paper/60">
            <span className="px-2 py-0.5 font-bold" style={{ background: chrome.bg, color: chrome.fg }}>
              Next · Era {String(nextEra.order).padStart(2, "0")}
            </span>
            {nextEra.years}
          </span>
          <span className="mt-3 flex items-center gap-4 font-display text-[clamp(2.5rem,7vw,5.5rem)] uppercase leading-none">
            {nextEra.title}
            <ArrowRight
              size={48}
              weight={OV_ICON_WEIGHT}
              aria-hidden
              className="shrink-0 transition-transform group-hover:translate-x-2 motion-reduce:transition-none"
            />
          </span>
        </span>
        <span className="max-w-[40ch] text-sm text-studio-paper/70">{nextEra.heroBadge}</span>
      </Link>
    </section>
  );
}
