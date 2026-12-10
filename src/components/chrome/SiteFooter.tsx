import Link from "next/link";
import VisitorBadge from "@/components/analytics/VisitorBadge";
import { renderNavIcon } from "@/lib/icons";
import { buildFooterColumns } from "@/lib/nav";

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <p className="mb-4 text-[0.72rem] font-bold tracking-[0.12em] uppercase text-[#F4EFE6]/55">
        {title}
      </p>
      <ul className="grid gap-2.5">
        {links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            <Link
              href={link.href}
              className="ov-icon-inline text-[0.82rem] font-semibold tracking-[0.05em] uppercase text-[#F4EFE6] transition-colors hover:text-[#F5B301]"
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
    <footer className="relative border-t border-[#F4EFE6]/20 bg-[#0E0D0C] text-[#F4EFE6]">
      <div className="mx-auto max-w-7xl px-5 pt-14 pb-10 sm:px-8">
        <div className="grid gap-12 border-b border-[#F4EFE6]/16 pb-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <Link
              href="/"
              className="font-display block text-[clamp(3rem,8vw,5.4rem)] leading-[0.88] text-[#F4EFE6]"
            >
              OLAMIDE
              <span className="text-[#F5B301]">VERSE</span>
            </Link>
            <p className="mt-5 max-w-[38ch] text-sm leading-relaxed text-[#F4EFE6]/72">
              A fan-made living archive of Olamide&apos;s career — eras, albums,
              and the street culture around them.
            </p>
            <p className="mt-6 inline-block border border-[#F4EFE6]/25 px-3 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-[#F5B301]">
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
            <p className="max-w-xl text-[0.72rem] tracking-[0.06em] uppercase text-[#F4EFE6]/65">
              {blurb}
            </p>
            <p className="text-[0.72rem] text-[#F4EFE6]/65">
              Curated &amp; Built by{" "}
              <a
                href="https://ajibolagenius.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#F4EFE6] underline decoration-[#F5B301] underline-offset-4 transition-colors hover:text-[#F5B301]"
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
