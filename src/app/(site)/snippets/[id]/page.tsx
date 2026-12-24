import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AudiogramCard from "@/components/AudiogramCard";
import Breadcrumb from "@/components/Breadcrumb";
import EmbedFrame from "@/components/EmbedFrame";
import ShareSnippet from "@/components/ShareSnippet";
import ShareToStory from "@/components/ShareToStory";
import { ACCENTS } from "@/lib/accents";
import { getEra, getSnippet, getSnippets } from "@/lib/content";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import { SITE_URL, resolvePageMetadata } from "@/lib/site";
import { ArrowLeft, ArrowRight, Disc } from "@phosphor-icons/react/ssr";

export async function generateStaticParams() {
  return (await getSnippets()).map((snippet) => ({ id: snippet.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const snippet = await getSnippet(id);
  if (!snippet) return {};
  return resolvePageMetadata({
    title: `${snippet.track} — snippet`,
    description: snippet.quote,
    path: `/snippets/${id}`,
  });
}

export default async function SnippetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const snippet = await getSnippet(id);
  if (!snippet) notFound();

  const [era, snippets] = await Promise.all([
    getEra(snippet.era),
    getSnippets(),
  ]);
  if (!era) notFound();

  const palette = ACCENTS[era.accent];
  const absoluteUrl = `${SITE_URL}/snippets/${snippet.id}`;

  const index = snippets.findIndex((s) => s.id === snippet.id);
  const prevSnippet = index > 0 ? snippets[index - 1] : undefined;
  const nextSnippet =
    index >= 0 && index < snippets.length - 1 ? snippets[index + 1] : undefined;

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Snippets", href: "/snippets" },
          { label: snippet.albumTitle, href: `/albums/${snippet.albumSlug}` },
          { label: snippet.track },
        ]}
        previous={
          prevSnippet
            ? {
                label: prevSnippet.track,
                href: `/snippets/${prevSnippet.id}`,
              }
            : null
        }
        next={
          nextSnippet
            ? {
                label: nextSnippet.track,
                href: `/snippets/${nextSnippet.id}`,
              }
            : null
        }
      />

      {/* Main Broadcast Console Spread */}
      <section className="bg-studio-paper px-4 py-10 text-studio-ink sm:px-8 lg:py-14">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
        {/* Left Column: Enhanced Featured Audiogram Card */}
        <div className="space-y-6">
          <AudiogramCard snippet={snippet} accent={era.accent} featured />

          {/* Previous / Next Tape Deck Controls */}
          <div className="flex items-center justify-between border border-studio-ink bg-white p-3.5">
            {prevSnippet ? (
              <Link
                href={`/snippets/${prevSnippet.id}`}
                className="group inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-studio-ink hover:text-studio-muted"
              >
                <ArrowLeft weight="bold" className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                <span>{prevSnippet.track}</span>
              </Link>
            ) : (
              <span className="text-xs font-mono text-studio-muted uppercase">First</span>
            )}

            {nextSnippet ? (
              <Link
                href={`/snippets/${nextSnippet.id}`}
                className="group inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-studio-ink hover:text-studio-muted"
              >
                <span>{nextSnippet.track}</span>
                <ArrowRight weight="bold" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            ) : (
              <span className="text-xs font-mono text-studio-muted uppercase">Latest</span>
            )}
          </div>
        </div>

        {/* Right Column: Studio Tape Monitor & Session Dispatch */}
        <div className="flex flex-col gap-6">
          {/* Analog Tape Monitor Frame */}
          <div className="border border-studio-ink bg-[#141210] p-4 text-studio-paper  sm:p-5">
            <p className="mb-3 border-b border-studio-paper/20 pb-2 font-mono text-xs uppercase tracking-[0.18em] text-studio-paper/60">Listen</p>

            {snippet.spotifyTrackId || snippet.youtubeId ? (
              <div className="rounded-xs overflow-hidden border border-paper/20">
                <EmbedFrame
                  title={snippet.track}
                  spotifyId={snippet.spotifyTrackId}
                  youtubeId={snippet.youtubeId}
                  provider="youtubemusic"
                />
              </div>
            ) : (
              <div className="border-2 border-dashed border-paper/30 p-6 text-center font-mono text-xs text-studio-paper/70">
                Embed player coming with the next archive pass. No audio is hosted here.
              </div>
            )}

            <p className="mt-3 text-center font-mono text-[0.65rem] tracking-wider uppercase text-studio-paper/60">
              Plays from the streaming service · nothing hosted here
            </p>
          </div>

          {/* Archival Session Dispatch Card */}
          <div className="border border-studio-ink bg-white p-6 sm:p-7">
            <div className="mb-4 flex items-center justify-between border-b-2 border-studio-ink pb-3">
              <div className="flex items-center gap-2">
                <Disc weight={OV_ICON_WEIGHT} className="h-4 w-4 text-studio-red" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-studio-ink">
                  About this bar
                </span>
              </div>
              <span className="font-mono text-[0.65rem] font-bold uppercase text-studio-muted">
                {snippet.year}
              </span>
            </div>

            <ul className="divide-y divide-ink/15 font-mono text-xs">
              <li className="flex items-baseline justify-between py-2.5">
                <span className="text-studio-muted uppercase tracking-wider">Album</span>
                <Link
                  href={`/albums/${snippet.albumSlug}`}
                  className="font-bold text-studio-ink underline decoration-danfo underline-offset-2 hover:text-studio-muted"
                >
                  {snippet.albumTitle} →
                </Link>
              </li>
              <li className="flex items-baseline justify-between py-2.5">
                <span className="text-studio-muted uppercase tracking-wider">Era</span>
                <Link
                  href={`/eras/${era.slug}`}
                  className="inline-flex items-center gap-1.5 font-bold text-studio-ink underline decoration-2 underline-offset-2 hover:text-studio-muted"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: palette.solid }}
                    aria-hidden="true"
                  />
                  <span>{era.title} →</span>
                </Link>
              </li>
            </ul>

            <div className="mt-4 border-l-2 border-studio-ink/20 bg-white p-3 text-xs leading-relaxed text-studio-muted">
              <span className="font-mono text-[0.65rem] font-bold uppercase tracking-wider block text-studio-ink mb-1">
                Note
              </span>
              {snippet.note}
            </div>

            {/* Social Share Suite */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t-2 border-studio-ink pt-5">
              <ShareSnippet url={absoluteUrl} title={snippet.track} />
              <ShareToStory
                storyUrl={`/snippets/${snippet.id}/story`}
                title={snippet.track}
              />
            </div>
          </div>
        </div>
        </div>
      </section>
    </>
  );
}
