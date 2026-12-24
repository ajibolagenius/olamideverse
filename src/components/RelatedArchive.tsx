import Link from "next/link";

/** Cross-links from an era chapter into the lineage, geography and snippets. */
export default function RelatedArchive({ eraTitle }: { eraTitle: string }) {
  const links = [
    { href: "/influence", title: "Influence", body: `Who shaped ${eraTitle}, and who it shaped.` },
    { href: "/impact", title: "Impact", body: "The places this chapter touched." },
    { href: "/snippets", title: "Snippets", body: "Shareable bars from the archive." },
  ];
  return (
    <section className="bg-studio-paper px-4 pb-14 text-studio-ink sm:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-studio-muted">Around {eraTitle}</p>
        <div className="grid gap-px border border-studio-ink bg-studio-ink sm:grid-cols-3">
          {links.map((d) => (
            <Link key={d.href} href={d.href} className="bg-studio-paper p-5 transition-colors hover:bg-white">
              <span className="font-display text-2xl uppercase">{d.title} →</span>
              <span className="mt-1 block text-sm text-studio-muted">{d.body}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
