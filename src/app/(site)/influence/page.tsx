import type { Metadata } from "next";
import Link from "next/link";
import InfluenceViewSwitcher from "@/components/InfluenceViewSwitcher";
import { getInfluenceGraph } from "@/lib/content";
import StudioHero from "@/components/studio/StudioHero";
import StudioSection from "@/components/studio/StudioSection";
import { resolvePageMetadata } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    title: "Influence",
    description:
      "A curated influence graph — mentors, peers, YBNL signees and collaborators around Olamide's career.",
    path: "/influence",
  });
}

export default async function InfluencePage() {
  const graph = await getInfluenceGraph();
  return (
    <>
      <StudioHero
        tag="Influence"
        kicker="Curated, not algorithmic"
        title="The orbit."
        spotLine="Lineage, not a feed."
        intro="Mentors, YBNL signees, producers and peers around Olamide's career. Explore the graph, or switch to the dynasty view."
        stats={[
          { label: "People", value: graph.nodes.length },
          { label: "Links", value: graph.edges.length },
          { label: "Views", value: 2 },
          { label: "Since", value: 2010 },
        ]}
      />
      <StudioSection index="01" kicker="The graph" title="Explore">
        <InfluenceViewSwitcher graph={graph} />
        <p className="mt-10 max-w-2xl text-sm leading-relaxed text-studio-muted">
          Editorial curation, not a similarity model. The roster is always visible; filters only dim or highlight. Firm exits carry end
          years, softer tenures are marked without invented dates, and co-signs stay off the roster. For the places the music moved
          through, see the{" "}
          <Link href="/impact" className="font-semibold underline decoration-studio-spot decoration-2 underline-offset-4 hover:text-studio-muted">
            Impact map
          </Link>
          .
        </p>
      </StudioSection>
    </>
  );
}
