"use client";

import { ArrowRight } from "@phosphor-icons/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import FavoriteButton from "@/components/fanzone/FavoriteButton";
import type { StudioEra } from "@/components/home/StudioMonograph";
import PlayButton from "@/components/studio/PlayButton";
import { OV_ICON_WEIGHT } from "@/lib/icons";

gsap.registerPlugin(ScrollTrigger);

// rem: sticky top of card 0 and the step per card (clears the 56/64px header).
const TOP_LG = 5.5;
const STEP_LG = 1.25;
const TOP_SM = 4.5;
const STEP_SM = 0.6;

/**
 * The home page's stacked chapter cards: each card sticks a little lower than
 * the last, and dims/shrinks only while the next one slides over it (scrubbed,
 * so scrolling back unstacks). Reduced motion: cards still stick, no tween.
 */
export default function EraStack({ eras, showFavorite = false }: { eras: StudioEra[]; showFavorite?: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      const plates = gsap.utils.toArray<HTMLElement>("[data-stack-plate]");
      const marks = gsap.utils.toArray<HTMLElement>("[data-stack-mark]");
      const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const top = (i: number) =>
        (window.matchMedia("(min-width: 1024px)").matches ? TOP_LG + i * STEP_LG : TOP_SM + i * STEP_SM) * rem();
      // A card taller than the room below its sticky top scrolls in normal flow and never stacks.
      // ponytail: measured once on mount; a resize after that keeps the first decision.
      const tall = plates.map((plate, i) => plate.offsetHeight > window.innerHeight - top(i));
      plates.forEach((plate, i) => {
        if (!tall[i]) return;
        plate.style.position = "relative";
        plate.style.top = "auto";
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        plates.forEach((plate, i) => {
          const next = marks[i + 1];
          if (!next || tall[i]) return;
          gsap.fromTo(
            plate,
            { scale: 1, filter: "brightness(1)" },
            {
              scale: 0.95,
              filter: "brightness(0.72)",
              ease: "none",
              immediateRender: false,
              scrollTrigger: {
                trigger: next,
                start: () => `top ${top(i) + plate.offsetHeight}px`,
                end: () => `top ${top(i + 1)}px`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        });
      });
    }, root);
    return () => {
      ctx.revert();
      el?.querySelectorAll<HTMLElement>("[data-stack-plate]").forEach((p) => {
        p.style.removeProperty("position");
        p.style.removeProperty("top");
      });
    };
  }, []);

  return (
    <div ref={root}>
      {eras.map((era, idx) => (
        <Fragment key={era.slug}>
          <div
            aria-hidden
            id={`era-${era.slug}`}
            data-stack-mark
            style={{ "--t": `${TOP_LG + idx * STEP_LG}rem`, "--t-m": `${TOP_SM + idx * STEP_SM}rem` } as CSSProperties}
            className={`scroll-mt-(--t-m) lg:scroll-mt-(--t) ${idx ? "mt-6 lg:mt-10" : ""}`}
          />
          <article
            data-stack-plate
            style={
              {
                "--t": `${TOP_LG + idx * STEP_LG}rem`,
                "--t-m": `${TOP_SM + idx * STEP_SM}rem`,
              } as CSSProperties
            }
            className="sticky top-(--t-m) origin-top border-2 border-studio-paper/25 bg-[#151311] p-4 text-studio-paper shadow-[0_-10px_30px_rgba(0,0,0,0.45)] sm:p-8 lg:top-(--t)"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-studio-paper/15 pb-3 font-mono text-[0.68rem] uppercase tracking-widest">
              <span className="text-studio-spot">
                Chapter {String(era.order).padStart(2, "0")} · {era.years}
              </span>
              <span className="text-studio-paper/60">
                {era.albumsCount} releases · {era.trackCount} tracks
              </span>
            </div>
            <div className="mt-4 grid grid-cols-12 items-start gap-4 sm:mt-5 sm:gap-5">
              {era.flagshipCover ? (
                <div className="relative col-span-4 aspect-square overflow-hidden border border-studio-paper/20 lg:col-span-3">
                  <Image
                    src={era.flagshipCover}
                    alt={`${era.flagshipAlbumTitle} cover art`}
                    fill
                    sizes="(min-width: 1024px) 20vw, 30vw"
                    className="object-cover"
                  />
                </div>
              ) : null}
              <div className={era.flagshipCover ? "col-span-8 lg:col-span-9" : "col-span-12"}>
                <h2 className="font-display text-2xl uppercase leading-none sm:text-4xl">{era.title}</h2>
                <p className="mt-2 line-clamp-3 max-w-[64ch] text-sm leading-relaxed text-studio-paper/80 sm:mt-3 sm:line-clamp-none sm:text-base">
                  {era.thesis}
                </p>
                <blockquote className="mt-4 hidden max-w-[60ch] border-l-2 border-studio-spot pl-3 text-sm italic text-studio-paper/65 sm:block">
                  &ldquo;{era.pullQuote}&rdquo;
                </blockquote>
                {era.albumTitles.length > 0 ? (
                  <ul className="mt-4 hidden flex-wrap gap-1.5 sm:flex" aria-label={`Releases in ${era.title}`}>
                    {era.albumTitles.map((t) => (
                      <li key={t} className="border border-studio-paper/25 px-2 py-0.5 font-mono text-[0.62rem] uppercase text-studio-paper/80">
                        {t}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-5">
                  <PlayButton cue={era.cue} tone="dark" />
                  <Link
                    href={`/eras/${era.slug}`}
                    className="inline-flex min-h-11 items-center gap-1.5 border border-studio-paper/35 px-3.5 font-mono text-[0.7rem] font-bold uppercase tracking-wider transition-colors hover:border-studio-paper hover:bg-studio-paper hover:text-studio-ink"
                  >
                    Read {era.title}
                    <ArrowRight weight={OV_ICON_WEIGHT} className="h-3 w-3" />
                  </Link>
                  {showFavorite ? (
                    <FavoriteButton id={`era:${era.slug}`} label={era.title} kind="era" href={`/eras/${era.slug}`} tone="ink" />
                  ) : null}
                </div>
              </div>
            </div>
          </article>
        </Fragment>
      ))}
    </div>
  );
}
