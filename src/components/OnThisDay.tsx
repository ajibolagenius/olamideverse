import Link from "next/link";
import { formatMonthDay, type OnThisDayResult } from "@/lib/anniversaries";

/** Homepage anniversary highlight: live anniversary today, or nearest archival milestone. */
export default function OnThisDay({ result }: { result: OnThisDayResult }) {
  if (result.kind === "none") return null;

  if (result.kind === "today") {
    const items = result.items;
    return (
      <section className="border-t border-[#0E0D0C]/16 bg-[#F4EFE6] px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display mb-5 text-2xl uppercase text-[#0E0D0C]">
            On This Day
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {items.map((item) => {
              const yearsAgo = result.currentYear - item.year;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className="block border border-[#0E0D0C]/25 bg-white transition-colors hover:border-[#0E0D0C]"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#0E0D0C]/15 bg-[#F5B301] px-4 py-2 text-[#0E0D0C]">
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Anniversary
                    </span>
                    <span className="font-display text-lg">
                      {yearsAgo} {yearsAgo === 1 ? "year" : "years"} ago
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="font-display text-2xl leading-tight text-[#0E0D0C]">
                      {item.title}
                    </p>
                    {item.body ? (
                      <p className="mt-2 text-sm leading-relaxed text-[#4A423A]">
                        {item.body}
                      </p>
                    ) : null}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  const { item } = result;
  return (
    <section className="border-t border-[#0E0D0C]/16 bg-[#F4EFE6] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href={item.href}
          className="flex flex-col justify-between gap-4 border border-[#0E0D0C]/22 bg-white p-5 transition-colors hover:border-[#0E0D0C] sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#8A6400]">
              From the archive · {formatMonthDay(item.month, item.day)} {item.year}
            </p>
            <p className="font-display mt-1 text-2xl leading-tight text-[#0E0D0C]">
              {item.title}
            </p>
            {item.body ? (
              <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-[#4A423A]">
                {item.body}
              </p>
            ) : null}
          </div>
          <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-[#0E0D0C] underline underline-offset-4">
            Read →
          </span>
        </Link>
      </div>
    </section>
  );
}
