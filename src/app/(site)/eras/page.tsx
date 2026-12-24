import type { Metadata } from "next";
import Link from "next/link";
import EraStack from "@/components/studio/EraStack";
import StudioHero, { studioCta } from "@/components/studio/StudioHero";
import StudioSection from "@/components/studio/StudioSection";
import { getFeatureFlags } from "@/lib/settings";
import { resolvePageMetadata } from "@/lib/site";
import { getStudioMonographProps } from "@/lib/studio-monograph";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    title: "Eras",
    description: "Olamide's whole career on one timeline — six eras, from The Upstart to Legacy.",
    path: "/eras",
  });
}

export default async function ErasPage() {
  const [{ eras }, flags] = await Promise.all([getStudioMonographProps(), getFeatureFlags()]);
  const releases = eras.reduce((n, e) => n + e.albumsCount, 0);
  const tracks = eras.reduce((n, e) => n + e.trackCount, 0);
  const first = eras[0];
  const last = eras[eras.length - 1];
  const startYear = first?.years.match(/\d{4}/)?.[0] ?? "2010";

  return (
    <>
      <StudioHero
        tag="The eras"
        kicker={`${startYear} to now · ${eras.length} chapters`}
        title="Six eras."
        spotLine="One legacy."
        intro="From a Bariga upstart to a label boss raising the next generation. Read the career chapter by chapter, or play each era's signature record."
        actions={
          <>
            {first ? (
              <Link href={`/eras/${first.slug}`} className={studioCta.primary}>
                Start at chapter 01 →
              </Link>
            ) : null}
            {last ? (
              <Link href={`/eras/${last.slug}`} className={studioCta.secondary}>
                Jump to now →
              </Link>
            ) : null}
          </>
        }
        stats={[
          { label: "Chapters", value: String(eras.length).padStart(2, "0") },
          { label: "Releases", value: releases },
          { label: "Album tracks", value: tracks },
          { label: "Span", value: `${startYear}–now` },
        ]}
      />

      <StudioSection index="01" kicker="Chapter by chapter" title="The timeline" tone="dark" className="pt-4 lg:pt-6">
        <EraStack eras={eras} showFavorite={flags.fanzone} />
      </StudioSection>

      <StudioSection index="02" kicker="Also in the archive" title="Keep digging">
        <div className="grid gap-px border border-studio-ink bg-studio-ink sm:grid-cols-3">
          {[
            { href: "/influence", title: "Influence", body: "Who he shaped, and who shaped him." },
            { href: "/impact", title: "Impact", body: "The map, from Bariga outward." },
            { href: "/snippets", title: "Snippets", body: "Bars from every era, ready to share." },
          ].map((d) => (
            <Link key={d.href} href={d.href} className="group bg-studio-paper p-5 transition-colors hover:bg-white">
              <span className="font-display text-2xl uppercase">{d.title} →</span>
              <span className="mt-1 block text-sm text-studio-muted">{d.body}</span>
            </Link>
          ))}
        </div>
      </StudioSection>
    </>
  );
}
