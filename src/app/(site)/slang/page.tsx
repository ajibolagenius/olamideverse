import type { Metadata } from "next";
import SlangGrid from "@/components/SlangGrid";
import StudioHero from "@/components/studio/StudioHero";
import StudioSection from "@/components/studio/StudioSection";
import { getEras, getSlang } from "@/lib/content";
import { resolvePageMetadata } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    title: "Street Lingo",
    description:
      "The Yoruba and Lagos street terms Olamide put into national circulation — what each one means, and the record that carried it.",
    path: "/slang",
  });
}

export default async function SlangPage() {
  const [terms, eras] = await Promise.all([getSlang(), getEras()]);

  const years = terms.map((t) => t.year);
  return (
    <>
      <StudioHero
        tag="Street Lingo"
        kicker={`${Math.min(...years)} – ${Math.max(...years)}`}
        title="The words"
        spotLine="that travelled."
        intro="Yoruba phrases and Mainland coinages that left Bariga as slang and came back as everyday Nigerian speech: what each means, and the record that carried it."
        stats={[
          { label: "Terms", value: terms.length },
          { label: "Eras", value: new Set(terms.map((t) => t.era)).size },
          { label: "First", value: Math.min(...years) },
          { label: "Latest", value: Math.max(...years) },
        ]}
      />
      <StudioSection index="01" kicker="The lexicon" title="Browse">
        <SlangGrid terms={terms} eras={eras} />
      </StudioSection>
    </>
  );
}
