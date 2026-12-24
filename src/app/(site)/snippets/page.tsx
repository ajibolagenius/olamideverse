import type { Metadata } from "next";
import SnippetGrid from "@/components/SnippetGrid";
import StudioHero from "@/components/studio/StudioHero";
import StudioSection from "@/components/studio/StudioSection";
import { getEras, getSnippets } from "@/lib/content";
import { resolvePageMetadata } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    title: "Snippets",
    description:
      "Shareable audiogram-style cards and cassette J-cards from the archive — key bars and era notes, with embeds for listening. No audio is hosted here.",
    path: "/snippets",
  });
}

export default async function SnippetsPage() {
  const [snippets, eras] = await Promise.all([getSnippets(), getEras()]);

  const years = snippets.map((t) => t.year);
  return (
    <>
      <StudioHero
        tag="Snippets"
        kicker={`${Math.min(...years)} – ${Math.max(...years)}`}
        title="The bars"
        spotLine="that stuck."
        intro="Key bars and era notes as shareable cards. Copy a link, post one to your story, or open the record it came from. Nothing is hosted here."
        stats={[
          { label: "Snippets", value: snippets.length },
          { label: "Eras", value: new Set(snippets.map((t) => t.era)).size },
          { label: "First", value: Math.min(...years) },
          { label: "Latest", value: Math.max(...years) },
        ]}
      />
      <StudioSection index="01" kicker="The cards" title="Browse">
        <SnippetGrid snippets={snippets} eras={eras} />
      </StudioSection>
    </>
  );
}
