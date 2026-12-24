import { ArrowUp, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import VisitorCount from "@/components/analytics/VisitorBadge";
import InstallButton from "@/components/chrome/InstallButton";
import { buildFooterColumns } from "@/lib/nav";

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="mb-3 font-mono text-[0.65rem] tracking-[0.14em] uppercase text-ink-muted">{title}</p>
      <ul className="grid">
        {links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            <Link
              href={link.href}
              className="inline-flex min-h-11 items-center text-sm text-paper/85 transition-colors hover:text-danfo"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Frozen deployment of the previous design (the `classic` branch); hidden when unset. */
const CLASSIC_URL = process.env.NEXT_PUBLIC_CLASSIC_URL;

export default function SiteFooter({ blurb, showFanZone = false }: { blurb: string; showFanZone?: boolean }) {
  const columns = buildFooterColumns({ showFanZone });
  const half = Math.ceil(columns.about.length / 2);

  return (
    <footer className="bg-ink text-ink-muted">
      <div className="h-1.5 bg-danfo" aria-hidden />
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-paper/15 pb-8">
          <div>
            <Link href="/" className="font-display inline-flex items-baseline gap-1 text-3xl leading-none text-paper">
              Olamide
              <span className="border-2 border-paper bg-danfo px-1.5 py-0.5 text-ink">Verse</span>
            </Link>
            <p className="mt-3 max-w-[44ch] text-sm leading-relaxed">
              A fan-made living archive of Olamide&apos;s career, era by era.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <InstallButton className="ov-install-btn inline-flex min-h-11 items-center gap-2 border border-paper/30 px-4 text-xs font-bold tracking-[0.08em] uppercase text-paper transition-colors hover:border-danfo hover:text-danfo">
              <DownloadSimple size={14} aria-hidden />
              Install app
            </InstallButton>
            <a
              href="#main-content"
              className="inline-flex min-h-11 items-center gap-2 border border-paper/30 px-4 text-xs font-bold tracking-[0.08em] uppercase text-paper transition-colors hover:border-danfo hover:text-danfo"
            >
              Back to top
              <ArrowUp size={14} aria-hidden />
            </a>
          </div>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 py-8 lg:grid-cols-4">
          <FooterColumn title="Archive" links={columns.archive} />
          <FooterColumn title="Explore" links={columns.explore} />
          <FooterColumn title="About" links={columns.about.slice(0, half)} />
          <FooterColumn title="Help" links={columns.about.slice(half)} />
        </nav>

        <div className="flex flex-col gap-2 border-t border-paper/15 pt-6 font-mono text-[0.68rem] tracking-[0.04em] sm:flex-row sm:items-center sm:justify-between">
          <p className="uppercase">{blurb}</p>
          <p>
            Built by{" "}
            <a
              href="https://ajibolagenius.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-paper underline decoration-danfo underline-offset-4 hover:text-danfo"
            >
              Ajibola Akelebe
            </a>{" "}
            · Lagos · <VisitorCount />
            {CLASSIC_URL ? (
              <>
                {" · "}
                <a
                  href={CLASSIC_URL}
                  className="text-paper underline decoration-danfo underline-offset-4 hover:text-danfo"
                >
                  View the old design
                </a>
              </>
            ) : null}
          </p>
        </div>
      </div>
    </footer>
  );
}
