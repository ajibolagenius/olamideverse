import Link from "next/link";
import { ArrowLeft, ArrowRight, CaretRight } from "@phosphor-icons/react/ssr";
import { OV_ICON_WEIGHT } from "@/lib/icons";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export type BreadcrumbSibling = {
  label: string;
  href: string;
};

export default function Breadcrumb({
  items,
  previous,
  next,
}: {
  items: BreadcrumbItem[];
  previous?: BreadcrumbSibling | null;
  next?: BreadcrumbSibling | null;
}) {
  if (items.length === 0) return null;

  return (
    <div className="bg-studio-ink px-4 pt-4 text-studio-paper sm:px-8">
      <div className="mx-auto max-w-7xl">
      <nav
        aria-label="Breadcrumb"
        className="border-b border-studio-paper/15 pb-3 font-mono text-xs uppercase tracking-[0.12em] text-studio-paper/60"
      >
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={`${item.label}-${index}`} className="flex items-center gap-x-2">
                {index > 0 ? (
                  <CaretRight
                    className="ov-icon text-studio-paper/35"
                    size={12}
                    weight={OV_ICON_WEIGHT}
                    aria-hidden
                  />
                ) : null}
                {item.href && !isLast ? (
                  <Link href={item.href} className="hover:text-studio-paper">
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className={isLast ? "text-studio-paper" : undefined}
                    aria-current={isLast ? "page" : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {previous || next ? (
        <nav
          aria-label="Adjacent pages"
          className="flex flex-wrap items-center justify-between gap-x-4 font-mono text-xs uppercase tracking-[0.12em]"
        >
          {previous ? (
            <Link
              href={previous.href}
              className="ov-icon-inline inline-flex min-h-11 items-center text-studio-paper/60 hover:text-studio-paper"
            >
              <ArrowLeft className="ov-icon" size={14} weight={OV_ICON_WEIGHT} aria-hidden />
              {previous.label}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={next.href}
              className="ov-icon-inline ml-auto inline-flex min-h-11 items-center text-studio-paper/60 hover:text-studio-paper"
            >
              {next.label}
              <ArrowRight className="ov-icon" size={14} weight={OV_ICON_WEIGHT} aria-hidden />
            </Link>
          ) : null}
        </nav>
      ) : null}
      </div>
    </div>
  );
}
