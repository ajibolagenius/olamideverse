import Link from "next/link";
import VisitorBadge from "@/components/analytics/VisitorBadge";
import Ticker from "@/components/chrome/Ticker";
import { renderNavIcon } from "@/lib/icons";
import { buildFooterColumns } from "@/lib/nav";

const FOOTER_TICKER = [
  "Bariga to the world",
  "Six eras · one legacy",
  "Embeds only — no hosted audio",
  "Fan archive · not affiliated",
  "Sixteen releases · 2011 — 2026",
];

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <p className="font-display mb-4 text-sm tracking-[0.08em] uppercase text-ink-muted">
        {title}
      </p>
      <ul className="grid gap-2.5">
        {links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            <Link
              href={link.href}
              className="ov-icon-inline text-[0.82rem] font-semibold tracking-[0.06em] uppercase text-paper transition-colors hover:text-danfo"
            >
              {renderNavIcon(link.href, { className: "ov-icon", size: 14 })}
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SiteFooter({
  blurb,
  showFanZone = false,
}: {
  blurb: string;
  showFanZone?: boolean;
}) {
  const columns = buildFooterColumns({ showFanZone });

  return (
    <footer className="relative border-t-6 border-danfo bg-ink text-ink-muted">
      <Ticker
        items={FOOTER_TICKER}
        className="border-b-3 border-ink bg-danfo text-ink"
      />

      <div className="mx-auto max-w-7xl px-5 pt-12 pb-10 sm:px-8">
        <div className="grid gap-12 border-b-3 border-[#3A332B] pb-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <Link
              href="/"
              className="font-display inline-flex items-baseline gap-1 text-[clamp(2.75rem,6vw,4.5rem)] leading-[0.9] text-paper"
            >
              Olamide
              <span className="border-3 border-ink bg-danfo px-2 py-0.5 text-ink">
                Verse
              </span>
            </Link>
            <p className="mt-5 max-w-[36ch] text-[0.95rem] leading-relaxed text-ink-muted">
              A fan-made living archive of Olamide&apos;s career — eras, albums,
              catalogued cuts, and the street culture around them.
            </p>
            <p className="mt-6 inline-block border-2 border-dashed border-danfo px-3 py-1 font-display text-xs uppercase tracking-[0.1em] text-danfo">
              Fan archive · Not affiliated
            </p>
          </div>

          <div className="grid gap-10 sm:grid-cols-3 sm:gap-8">
            <FooterColumn title="Archive" links={columns.archive} />
            <FooterColumn title="Explore" links={columns.explore} />
            <FooterColumn title="Meta" links={columns.meta} />
          </div>
        </div>

        <div className="flex flex-col items-center gap-5 pt-6 sm:flex-row sm:justify-between sm:gap-8">
          <div className="flex flex-col gap-1.5 text-center sm:text-left">
            <p className="max-w-xl text-[0.72rem] tracking-[0.06em] uppercase">
              {blurb}
            </p>
            <p className="text-[0.72rem] text-ink-muted">
              Curated &amp; Built by{" "}
              <a
                href="https://ajibolagenius.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-paper underline decoration-danfo underline-offset-4 transition-colors hover:text-danfo"
              >
                Ajibola Akelebe
              </a>{" "}
              · Lagos, Nigeria
            </p>
          </div>
          <VisitorBadge />
        </div>
      </div>
    </footer>
  );
}
