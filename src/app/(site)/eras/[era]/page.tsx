import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import AlbumCard from "@/components/AlbumCard";
import AudiogramCard from "@/components/AudiogramCard";
import Breadcrumb from "@/components/Breadcrumb";
import CommentBox from "@/components/fanzone/CommentBox";
import FavoriteButton from "@/components/fanzone/FavoriteButton";
import PollCard from "@/components/fanzone/PollCard";
import EraMoments from "@/components/EraMoments";
import InlineMarkdown from "@/components/InlineMarkdown";
import NextChapterCta from "@/components/NextChapterCta";
import PhotoPlaceholder from "@/components/PhotoPlaceholder";
import PullQuote from "@/components/PullQuote";
import RelatedArchive from "@/components/RelatedArchive";
import SaveOfflineButton from "@/components/SaveOfflineButton";
import PlayButton from "@/components/studio/PlayButton";
import StudioHero, { studioCta } from "@/components/studio/StudioHero";
import StudioSection from "@/components/studio/StudioSection";
import { ACCENTS, accentChrome } from "@/lib/accents";
import {
  getAlbumsByEra,
  getEra,
  getEras,
  getMediaItems,
  getSnippetsByEra,
} from "@/lib/content";
import { getPollDefs, pollsForScope } from "@/lib/fanzone/polls";
import { getComments, getPollResults } from "@/lib/fanzone/queries";
import { getEraPhoto } from "@/lib/photos";
import { getFeatureFlags } from "@/lib/settings";
import { resolvePageMetadata } from "@/lib/site";
import { getStudioMonographProps } from "@/lib/studio-monograph";

export async function generateStaticParams() {
  return (await getEras()).map((era) => ({ era: era.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ era: string }>;
}): Promise<Metadata> {
  const { era: eraSlug } = await params;
  const era = await getEra(eraSlug);
  if (!era) return {};
  return resolvePageMetadata({
    title: `${era.title} (${era.years})`,
    description: era.thesis,
    path: `/eras/${eraSlug}`,
  });
}

export default async function EraPage({
  params,
  searchParams,
}: {
  params: Promise<{ era: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { era: eraSlug } = await params;
  const { preview } = await searchParams;
  const era = await getEra(eraSlug, { previewToken: preview });
  if (!era) notFound();

  const [eras, albums, allMedia, snippets, flags, eraPhoto, studio] = await Promise.all([
    getEras(),
    getAlbumsByEra(era.slug),
    getMediaItems(),
    getSnippetsByEra(era.slug),
    getFeatureFlags(),
    getEraPhoto(era.slug),
    getStudioMonographProps(),
  ]);
  const studioEra = studio.eras.find((e) => e.slug === era.slug);
  const comments = flags.comments ? await getComments(`era-${era.slug}`) : [];
  const polls = flags.polls
    ? pollsForScope(await getPollDefs(), "era", era.slug)
    : [];
  const pollResults = await Promise.all(polls.map((p) => getPollResults(p.id)));
  const accent = ACCENTS[era.accent];
  const chrome = accentChrome(era.accent);
    const media = allMedia.filter((item) => item.era === era.slug);
  const prevEra = eras.find((e) => e.order === era.order - 1);
  const nextEra = era.open
    ? undefined
    : eras.find((e) => e.order === era.order + 1);

  return (
    <div style={{ "--ov-era-accent": accent.solid } as CSSProperties}>
      <Breadcrumb
        items={[
          { label: "Eras", href: "/eras" },
          { label: era.title },
        ]}
        previous={
          prevEra
            ? { label: prevEra.title, href: `/eras/${prevEra.slug}` }
            : null
        }
        next={
          nextEra
            ? { label: nextEra.title, href: `/eras/${nextEra.slug}` }
            : null
        }
      />

      <StudioHero
        tag={`Era ${String(era.order).padStart(2, "0")} · ${era.heroBadge}`}
        title={era.title}
        spotLine={era.years}
        intro={era.heroIntro}
        spot={chrome.bg}
        spotInk={chrome.fg}
        spotText={accent.onSolid === "#181410" ? accent.solid : accent.tint}
        actions={
          <>
            <PlayButton cue={studioEra?.cue ?? null} tone="dark" label={studioEra?.cue ? `Play ${studioEra.cue.title}` : undefined} />
            {albums[0] ? (
              <Link href={`/albums/${albums[albums.length - 1].slug}`} className={studioCta.secondary}>
                The records →
              </Link>
            ) : null}
            <SaveOfflineButton href={`/eras/${era.slug}`} title={era.title} subtitle={era.years} kind="era" tone="ink" />
            {flags.fanzone ? (
              <FavoriteButton id={`era:${era.slug}`} label={era.title} kind="era" href={`/eras/${era.slug}`} tone="ink" />
            ) : null}
          </>
        }
        aside={
          studioEra?.flagshipCover ? (
            <Link
              href={`/albums/${studioEra.flagshipAlbumSlug}`}
              className="group relative mx-auto hidden aspect-square w-full max-w-md border border-studio-paper/25 lg:block"
            >
              <Image
                src={studioEra.flagshipCover}
                alt={`${studioEra.flagshipAlbumTitle} cover art`}
                fill
                priority
                sizes="28rem"
                className="object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 bg-studio-ink/85 px-4 py-2 font-mono text-xs uppercase tracking-wider">
                {studioEra.flagshipAlbumTitle} · {studioEra.flagshipYear}
              </span>
            </Link>
          ) : null
        }
        stats={[
          { label: "Releases", value: albums.length },
          { label: "Album tracks", value: albums.reduce((n, a) => n + a.tracklist.length, 0) },
          { label: "Moments", value: era.moments.length },
          { label: "Years", value: era.years },
        ]}
      />

      {era.contextBody.length > 0 ? (
        <StudioSection index="01" kicker="The context" title={era.contextHeading}>
          <div className="grid gap-11 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <div className="max-w-[65ch]">
              {era.contextBody.map((p, i) => (
                <p key={i} className="mb-4 text-lg leading-relaxed">
                  <InlineMarkdown text={p} />
                </p>
              ))}
            </div>
          </div>
          <div className="border border-studio-ink">
            <PhotoPlaceholder
              accent={era.accent}
              label={`Archival photo — ${era.title}, ${era.years}`}
              photo={eraPhoto}
            />
          </div>
          </div>
        </StudioSection>
      ) : null}

      {albums.length > 0 ? (
        <StudioSection index="02" kicker="The records" title={`The ${albums.length === 1 ? "album" : "albums"} of the era`}>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {albums.map((album, i) => (
              <AlbumCard
                key={album.slug}
                album={album}
                era={era}
                priority={i === 0}
                showFavorite={flags.fanzone}
                flagship={i === 0}
              />
            ))}
          </div>
        </StudioSection>
      ) : null}

      <section className="bg-studio-ink px-4 py-14 text-studio-paper sm:px-8 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <PullQuote accent={era.accent} text={era.pullQuote} highlight={era.pullQuoteHighlight} tone="dark" />
        </div>
      </section>

      <EraMoments era={era} />

      {snippets.length > 0 ? (
        <StudioSection
          kicker="Share a snippet"
          title="Bars from this era"
          action={
            <Link href="/snippets" className={studioCta.light}>
              All snippets →
            </Link>
          }
        >
          <div className="grid gap-8 md:grid-cols-2">
            {snippets.slice(0, 4).map((snippet) => (
              <AudiogramCard
                key={snippet.id}
                snippet={snippet}
                accent={era.accent}
              />
            ))}
          </div>
        </StudioSection>
      ) : null}

      {media.length > 0 ? (
        <StudioSection kicker="From the media archive" title="Watch this era">
          <ul className="max-w-3xl border-t border-studio-ink">
            {media.map((item) => (
              <li key={item.id}>
                <Link
                  href="/media"
                  className="flex min-h-12 items-baseline justify-between gap-4 border-b border-studio-ink/20 px-1 py-3 transition-colors hover:bg-white"
                >
                  <span className="font-semibold">{item.title}</span>
                  <span className="shrink-0 font-mono text-xs uppercase text-studio-muted">
                    {item.type.replace("-", " ")} · {item.year}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </StudioSection>
      ) : null}

      <RelatedArchive eraTitle={era.title} />

      {nextEra ? (
        <NextChapterCta nextEra={nextEra} />
      ) : era.open ? (
        <section className="bg-studio-paper px-4 pb-20 sm:px-8">
          <div className="mx-auto max-w-7xl border border-dashed border-studio-ink p-9 text-center">
            <h3 className="font-display mb-2.5 text-3xl uppercase">This era stays open</h3>
            <p className="mx-auto mb-5 max-w-[52ch] text-studio-muted">
              There&apos;s no next chapter to hand off to yet — just whatever comes
              next. Check back as the archive grows, or revisit where it all
              started.
            </p>
            <Link href="/eras" className={studioCta.light}>
              Back to all eras
            </Link>
          </div>
        </section>
      ) : null}

      {polls.length > 0 ? (
        <StudioSection kicker="The fans decided" title="Polls">
          <div className="grid gap-5 sm:grid-cols-2">
            {polls.map((poll, i) => (
              <PollCard
                key={poll.id}
                poll={poll}
                initialCounts={pollResults[i].counts}
                initialUserVote={pollResults[i].userVote}
              />
            ))}
          </div>
        </StudioSection>
      ) : null}

      {flags.comments ? (
        <StudioSection kicker="Talk about it" title="Comments">
          <CommentBox
            threadId={`era-${era.slug}`}
            threadLabel={era.title}
            initialComments={comments}
          />
        </StudioSection>
      ) : null}
    </div>
  );
}
