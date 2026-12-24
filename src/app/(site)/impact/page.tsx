import type { Metadata } from "next";
import Link from "next/link";
import ImpactViewSwitcher from "@/components/ImpactViewSwitcher";
import { getImpactPlaces } from "@/lib/content";
import StudioHero from "@/components/studio/StudioHero";
import StudioSection from "@/components/studio/StudioSection";
import { resolvePageMetadata } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    title: "Impact map",
    description:
      "Bariga to the diaspora — places where Olamide's music, concerts and cultural ripples landed.",
    path: "/impact",
  });
}

export default async function ImpactPage() {
  const places = await getImpactPlaces();
  return (
    <>
      <StudioHero
        tag="Impact"
        kicker="Bariga to the diaspora"
        title="The route."
        spotLine="Where it landed."
        intro="From Bariga corners to OLIC stages to diaspora bills: a curated geography of the career, not a complete tour history."
        stats={[
          { label: "Places", value: places.length },
          { label: "Kinds", value: new Set(places.map((p) => p.kind)).size },
          { label: "Origin", value: "Bariga" },
          { label: "Next", value: "The O2" },
        ]}
      />
      <StudioSection index="01" kicker="The map" title="Explore">
        <ImpactViewSwitcher places={places} />
        <p className="mt-10 max-w-2xl text-sm leading-relaxed text-studio-muted">
          For the people around the music, open the{" "}
          <Link href="/influence" className="font-semibold underline decoration-studio-spot decoration-2 underline-offset-4 hover:text-studio-muted">
            Influence graph
          </Link>
          . Places here are working archive notes, refined as dates and venues are verified.
        </p>
      </StudioSection>
    </>
  );
}
