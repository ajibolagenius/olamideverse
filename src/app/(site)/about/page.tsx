import type { Metadata } from "next";
import Link from "next/link";
import PosterHero from "@/components/PosterHero";
import PullQuote from "@/components/PullQuote";
import SectionLabel from "@/components/ui/SectionLabel";
import { resolvePageMetadata } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata({
    title: "About",
    description:
      "What OlamideVerse is, who made it, and the rules it lives by. A fan project — not affiliated with Olamide or YBNL Nation.",
    path: "/about",
  });
}

const COLOPHON = [
  {
    heading: "Typography",
    body: "Anton for display, chosen for poster scale and full Yoruba diacritic support. Archivo for text and UI.",
  },
  {
    heading: "Motion",
    body: "One library, GSAP + ScrollTrigger — five named motions: paste-up, ink-reveal, roll-by, pin-scroll, duotone-shift.",
  },
  {
    heading: "Sourcing",
    body: "Career facts and dates cross-checked against public sources — Wikipedia, AllMusic, contemporary music press and the artist's own interviews. The Songs catalogue draws lead/feature/freestyle tables from the Wikipedia discography plus early-2010 blog credits, with verification tiers on every row.",
  },
  {
    heading: "Visual system",
    body: "Afro-street editorial — danfo yellow, adire indigo, paper and ink. Paste-up tilt, hard shadows, thick rules. No glass, no neon, no glitch.",
  },
  {
    heading: "The mark",
    body: "The site icon is a danfo-yellow ring on ink — read it as a vinyl record or as the O in Olamide, whichever comes first. Same three colors as everything else here, nothing borrowed from a template.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PosterHero
        eyebrow="The masthead"
        title={
          <>
            About the <span className="text-[var(--color-spot)]">Archive</span>
          </>
        }
      />

      <section className="mx-auto max-w-3xl px-5 pt-16 sm:px-8">
        <SectionLabel>What this is</SectionLabel>
        <h2 className="ov-ink-wipe font-display mb-5 text-4xl">Archive. Editorial. Street.</h2>
        <p className="mb-4 text-lg leading-relaxed">
          Streaming platforms have the songs. Blogs have the news.
          OlamideVerse exists because nobody had put the <b>story</b> in one
          place — the cultural context, the era-defining moments, the lineage
          running from Coded Tunes to YBNL Nation to the artists Olamide
          raised after him.
        </p>
        <p className="mb-4 text-lg leading-relaxed">
          This is not a music player with extra pages. It&apos;s a cultural
          archive with the music running through it — every track lives here
          as an embed, never hosted, because the point is context, not a
          streaming library. The{" "}
          <Link href="/songs" className="ov-link-underline font-semibold text-studio-ink hover:text-oxide">
            Songs catalogue
          </Link>{" "}
          indexes titles and credits across the run; eras and albums carry the
          story. It is not a fan forum, and it is not a tech demo: motion
          and interactivity exist to serve the story, never to show off.
        </p>
        <p className="text-lg leading-relaxed">
          The organizing idea is simple: Olamide&apos;s career told as six
          eras, each with its own chapter, mood and soundtrack. Albums belong
          to eras. Media belongs to eras. Every page is one continuous
          fabric, not a pile of siloed sections.
        </p>
      </section>

      <section className="mx-auto max-w-3xl px-5 pt-12 sm:px-8">
        <PullQuote
          accent="danfo"
          text="Ship depth, not breadth. One finished era chapter beats ten stubbed features."
          highlight="One finished era chapter beats ten stubbed features."
          cite="The project's own first principle"
        />
      </section>

      <section className="mx-auto max-w-3xl px-5 pt-12 sm:px-8">
        <SectionLabel>Who made it</SectionLabel>
        <h2 className="font-display mb-5 text-3xl">A fan project, built in the open</h2>
        <p className="mb-6 text-lg leading-relaxed">
          OlamideVerse is an independent, unofficial archive made by a fan of
          the music, not by Olamide or YBNL Nation. There is no affiliation,
          sponsorship or endorsement between this project and the artist, his
          label, or his estate — that stays true on every page, not just this
          one.
        </p>

        {/* Creator & Curator Profile Card */}
        <div
          className="border border-studio-ink bg-white p-6 shadow-print"
          data-tilt="0.3"
          style={{ rotate: "0.3deg" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-studio-ink pb-3">
            <div>
              <span className="font-mono text-[0.68rem] font-bold uppercase tracking-wider text-oxide">
                CURATOR & LEAD ENGINEER
              </span>
              <h3 className="font-display text-2xl uppercase tracking-tight text-studio-ink">
                Ajibola Akelebe
              </h3>
            </div>
            <span className="border border-studio-ink bg-studio-spot px-2.5 py-1 font-mono text-[0.68rem] font-bold uppercase tracking-wider text-studio-ink">
              Lagos, Nigeria
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <p className="text-sm leading-relaxed text-studio-muted">
              Full-Stack Software Engineer and Visual Designer based in Lagos,
              creating for a global audience. OlamideVerse was researched,
              architected, typeset, and engineered from scratch as a living tribute
              to 16 years of Nigerian street-hop cultural heritage and Olamide&apos;s
              indelible impact on contemporary African music.
            </p>
            <p className="font-mono text-xs text-studio-ink/80">
              Stack: Next.js 16 · React 19 · Tailwind v4 · GSAP Motion · Driver.js · Supabase
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t-2 border-studio-ink/15 pt-4 font-mono text-xs font-bold uppercase">
            <a
              href="https://ajibolagenius.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 border border-studio-ink bg-studio-spot px-3 py-1.5 text-studio-ink transition-transform hover:-translate-y-0.5"
            >
              <span>Portfolio</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href="https://github.com/ajibolagenius"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 border border-studio-ink bg-white px-3 py-1.5 text-studio-ink transition-transform hover:-translate-y-0.5 hover:bg-white"
            >
              <span>GitHub</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href="https://linkedin.com/in/ajibolaakelebe"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 border border-studio-ink bg-white px-3 py-1.5 text-studio-ink transition-transform hover:-translate-y-0.5 hover:bg-white"
            >
              <span>LinkedIn</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href="https://twitter.com/ajibolagenius"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 border border-studio-ink bg-white px-3 py-1.5 text-studio-ink transition-transform hover:-translate-y-0.5 hover:bg-white"
            >
              <span>Twitter / X</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-studio-muted">
          If anything here is inaccurate, out of date, or should be removed
          at the rights holder&apos;s request, see the{" "}
          <Link href="/legal" className="ov-link-underline font-semibold text-adire hover:text-oxide">
            Legal
          </Link>{" "}
          page for a takedown contact.
        </p>
      </section>

      <section className="mx-auto max-w-3xl px-5 pt-12 sm:px-8">
        <SectionLabel>Deeper in the archive</SectionLabel>
        <h2 className="font-display mb-5 text-3xl">Lineage & geography</h2>
        <p className="mb-6 text-lg leading-relaxed text-studio-muted">
          Beyond eras and albums — shareable snippet cards, a curated influence
          graph, and a real-geography impact map of places the music touched.
          Find them under More in the header, or here:
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/songs" className="ov-btn ov-btn-ghost px-4 py-2 text-xs">
            Songs catalogue →
          </Link>
          <Link href="/snippets" className="ov-btn ov-btn-ghost px-4 py-2 text-xs">
            Audiogram snippets →
          </Link>
          <Link href="/influence" className="ov-btn ov-btn-ghost px-4 py-2 text-xs">
            Influence graph →
          </Link>
          <Link href="/impact" className="ov-btn ov-btn-ghost px-4 py-2 text-xs">
            Impact map →
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <SectionLabel>Colophon</SectionLabel>
        <div
          className="grid gap-6 border border-studio-ink bg-white p-7 sm:grid-cols-2"
          data-tilt="-0.4"
          style={{ rotate: "-0.4deg" }}
        >
          {COLOPHON.map((c) => (
            <div key={c.heading}>
              <h4 className="mb-2 text-[0.8rem] font-bold tracking-[0.06em] uppercase">
                {c.heading}
              </h4>
              <p className="text-[0.95rem] leading-relaxed text-studio-muted">{c.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
