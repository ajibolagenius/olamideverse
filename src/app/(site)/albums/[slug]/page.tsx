import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AudiogramCard from "@/components/AudiogramCard";
import Breadcrumb from "@/components/Breadcrumb";
import CommentBox from "@/components/fanzone/CommentBox";
import FavoriteButton from "@/components/fanzone/FavoriteButton";
import PollCard from "@/components/fanzone/PollCard";
import CoverArt from "@/components/CoverArt";
import EmptyState from "@/components/EmptyState";
import Prose from "@/components/Prose";
import RelatedAlbums from "@/components/RelatedAlbums";
import SaveOfflineButton from "@/components/SaveOfflineButton";
import Tracklist from "@/components/Tracklist";
import PlayButton from "@/components/studio/PlayButton";
import StudioHero, { studioCta } from "@/components/studio/StudioHero";
import StudioSection from "@/components/studio/StudioSection";
import { ACCENTS, accentChrome } from "@/lib/accents";
import { relatedByCollaborator } from "@/lib/collaborators";
import {
  ALBUM_TYPE_LABEL,
  getAlbum,
  getAlbums,
  getEra,
  getSnippetsByAlbum,
} from "@/lib/content";
import { getPollDefs, pollsForScope } from "@/lib/fanzone/polls";
import { getComments, getPollResults } from "@/lib/fanzone/queries";
import { getAlbumCover } from "@/lib/photos";
import {
  getBlockedEmbeds,
  getFeatureFlags,
} from "@/lib/settings";
import { resolvePageMetadata } from "@/lib/site";
import { getStudioMonographProps } from "@/lib/studio-monograph";

export async function generateStaticParams() {
  return (await getAlbums()).map((album) => ({ slug: album.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const album = await getAlbum(slug);
  if (!album) return {};
  return resolvePageMetadata({
    title: `${album.title} (${album.year})`,
    description: `${album.title} — ${album.year} ${ALBUM_TYPE_LABEL[album.type]}. Tracklist, embeds and the story of where it landed.`,
    path: `/albums/${slug}`,
  });
}

export default async function AlbumPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const album = await getAlbum(slug, { previewToken: preview });
  if (!album) notFound();

  const era = (await getEra(album.era))!;
  const chromeAccent =
    era.accent === "ink" ? "danfo" : era.accent;
  const { bg: badgeBg, fg: badgeFg } = accentChrome(chromeAccent);
  const [flags, blocks, albums, snippets, studio] = await Promise.all([
    getFeatureFlags(),
    getBlockedEmbeds(),
    getAlbums(),
    getSnippetsByAlbum(album.slug),
    getStudioMonographProps(),
  ]);
  const cue = studio.albums.find((a) => a.slug === album.slug)?.cue ?? null;
  const comments = flags.comments
    ? await getComments(`album-${album.slug}`)
    : [];
  const polls = flags.polls
    ? pollsForScope(await getPollDefs(), "album", album.slug)
    : [];
  const pollResults = await Promise.all(polls.map((p) => getPollResults(p.id)));

  const albumIndex = albums.findIndex((a) => a.slug === album.slug);
  const prevAlbum = albumIndex > 0 ? albums[albumIndex - 1] : undefined;
  const nextAlbum =
    albumIndex >= 0 && albumIndex < albums.length - 1 ? albums[albumIndex + 1] : undefined;
  const cover = getAlbumCover(album.slug);

  const sameEraAlbums = albums
    .filter((a) => a.era === album.era && a.slug !== album.slug)
    .slice(0, 4);
  const collaboratorMatches = relatedByCollaborator(album, albums).slice(0, 4);

  const metaFacts = [
    album.released ? { label: "Released", value: album.released } : null,
    album.label ? { label: "Label", value: album.label } : null,
    album.producer ? { label: "Producer", value: album.producer } : null,
    {
      label: "Type",
      value:
        album.tracklist.length > 0
          ? `${ALBUM_TYPE_LABEL[album.type]} · ${album.tracklist.length} tracks`
          : ALBUM_TYPE_LABEL[album.type],
    },
  ].filter((f): f is { label: string; value: string } => f !== null);

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Discography", href: "/albums" },
          { label: era.title, href: `/eras/${era.slug}` },
          { label: album.title },
        ]}
        previous={
          prevAlbum
            ? { label: prevAlbum.title, href: `/albums/${prevAlbum.slug}` }
            : null
        }
        next={
          nextAlbum
            ? { label: nextAlbum.title, href: `/albums/${nextAlbum.slug}` }
            : null
        }
      />

      <StudioHero
        tag={`Era ${String(era.order).padStart(2, "0")} · ${era.title}`}
        kicker={ALBUM_TYPE_LABEL[album.type]}
        title={album.title}
        spotLine={album.year}
        spot={badgeBg}
        spotInk={badgeFg}
        spotText={ACCENTS[chromeAccent].onSolid === "#181410" ? ACCENTS[chromeAccent].solid : ACCENTS[chromeAccent].tint}
        actions={
          <>
            <PlayButton cue={cue} tone="dark" label={cue ? `Play ${cue.title}` : undefined} />
            <a href="#tracklist" className={studioCta.secondary}>
              Tracklist ↓
            </a>
            <Link href={`/eras/${era.slug}`} className={studioCta.secondary}>
              The era →
            </Link>
            <SaveOfflineButton
              href={`/albums/${album.slug}`}
              title={album.title}
              subtitle={`${ALBUM_TYPE_LABEL[album.type]} · ${album.year}`}
              kind="album"
              tone="ink"
            />
            {flags.fanzone ? (
              <FavoriteButton id={`album:${album.slug}`} label={album.title} kind="album" href={`/albums/${album.slug}`} tone="ink" />
            ) : null}
          </>
        }
        aside={
          <div className="mx-auto w-full max-w-md">
            <div className="relative flex items-center">
              <div className="relative z-10 w-[70%] border border-studio-paper/25">
                <CoverArt title={album.title} slug={album.slug} accent={era.accent} className="aspect-square" priority />
              </div>
              <span
                aria-hidden
                className="-ml-[28%] aspect-square w-[58%] rounded-full border border-studio-paper/15"
                style={{ background: "repeating-radial-gradient(circle, #1a1816 0 2px, #0e0d0c 2px 5px)" }}
              />
            </div>
            <p className="mt-3 font-mono text-[0.65rem] uppercase tracking-wider text-studio-paper/50">
              Cover art
              {cover?.sourceUrl ? (
                <>
                  {" · "}
                  <a href={cover.sourceUrl} className="underline hover:text-studio-paper" target="_blank" rel="noopener noreferrer">
                    via Deezer<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </>
              ) : null}
              {" · "}
              <Link href="/legal" className="underline hover:text-studio-paper">
                Legal
              </Link>
            </p>
          </div>
        }
        stats={metaFacts.map((f) => ({ label: f.label, value: <span className="text-xl sm:text-2xl">{f.value}</span> }))}
      />

      {album.body ? (
        <StudioSection index="01" kicker="The story" title="Where it landed">
          <div className="max-w-[68ch]">
            <Prose source={album.body} accent={era.accent} />
          </div>
        </StudioSection>
      ) : null}

      <StudioSection id="tracklist" index="02" kicker="Tracklist" title={`${album.tracklist.length || "No"} tracks`}>
        {album.tracklist.length > 0 ? (
          <Tracklist
            tracks={album.tracklist}
            albumSlug={album.slug}
            albumTitle={album.title}
            albumYear={album.year}
            spotifyAlbumId={album.embeds.spotifyAlbumId}
            keyBars={album.keyBars}
            credits={album.credits}
            showPlaylist={flags.fanzone}
            blocks={blocks}
          />
        ) : (
          <EmptyState message="Tracklist coming with the content pass — check back as the archive grows." />
        )}
      </StudioSection>

      <RelatedAlbums
        sameEra={sameEraAlbums}
        era={era}
        collaboratorMatches={collaboratorMatches}
        showFavorites={flags.fanzone}
      />

      {snippets.length > 0 ? (
        <StudioSection
          kicker="Share a snippet"
          title="Bars from this record"
          action={
            <Link href="/snippets" className={studioCta.light}>
              All snippets →
            </Link>
          }
        >
          <div className="grid gap-8 md:grid-cols-2">
            {snippets.map((snippet) => (
              <AudiogramCard
                key={snippet.id}
                snippet={snippet}
                accent={era.accent}
              />
            ))}
          </div>
        </StudioSection>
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
            threadId={`album-${album.slug}`}
            threadLabel={album.title}
            initialComments={comments}
          />
        </StudioSection>
      ) : null}
    </>
  );
}
