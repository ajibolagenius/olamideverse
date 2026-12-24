import Link from "next/link";
import StudioSection from "@/components/studio/StudioSection";
import { dayOfYear, formatMonthDay, getUpcoming, type Anniversary } from "@/lib/anniversaries";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
const pct = (doy: number) => `${((doy - 0.5) / 365) * 100}%`;
/** Keep marker labels inside the ruler at the year's ends. */
const edge = (a: Anniversary) => {
  const d = dayOfYear(a.month, a.day);
  return d < 40 ? "left-0" : d > 325 ? "right-0" : "left-1/2 -translate-x-1/2";
};
// Ruler is ≥720px wide and each marker's hit area is 44px, so markers less than
// 23 days apart must sit in different lanes (2.75rem apart) to never overlap.
const MIN_GAP_DAYS = 23;
const LANE_REM = 2.75;
const BASE_REM = 2.5;
function laneOf(anniversaries: Anniversary[]) {
  const ends: number[] = [];
  const lanes = new Map<string, number>();
  for (const a of [...anniversaries].sort((x, y) => dayOfYear(x.month, x.day) - dayOfYear(y.month, y.day))) {
    const d = dayOfYear(a.month, a.day);
    let lane = ends.findIndex((end) => d - end >= MIN_GAP_DAYS);
    if (lane < 0) lane = ends.push(d) - 1;
    else ends[lane] = d;
    lanes.set(a.key, lane);
  }
  return { lanes, count: Math.max(1, ends.length) };
}
const kindLabel = (a: Anniversary) => (a.kind === "album" ? a.body ?? "Release" : "Moment");

/** Home "archive calendar": today's (or the next) anniversary, a year ruler of every dated event, and what's coming up. */
export default function OnThisDay({ anniversaries, todayIso }: { anniversaries: Anniversary[]; todayIso: string }) {
  if (anniversaries.length === 0) return null;
  const today = new Date(`${todayIso}T12:00:00Z`);
  const month = today.getUTCMonth() + 1;
  const day = today.getUTCDate();
  const year = today.getUTCFullYear();
  const todayDoy = dayOfYear(month, day);
  const exact = anniversaries.filter((a) => a.month === month && a.day === day);
  const upcoming = getUpcoming(anniversaries, today, exact.length ? 3 : 4);
  const next = exact.length ? null : upcoming.shift();
  const feature = exact[0] ?? next!.item;
  const yearsOn = (exact.length ? year : next!.year) - feature.year;
  const { lanes, count: laneCount } = laneOf(anniversaries);

  return (
    <StudioSection
      id="s27-on-this-day"
      kicker="On this day"
      title={exact.length ? `${yearsOn} years ago today.` : `Next up in ${next!.inDays} ${next!.inDays === 1 ? "day" : "days"}.`}
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Feature date block */}
        <Link
          href={feature.href}
          className="group grid grid-cols-[auto_minmax(0,1fr)] border border-studio-ink bg-white transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-studio-ink motion-reduce:transform-none"
        >
          <div className="flex flex-col items-center justify-center bg-studio-spot px-5 py-6 text-studio-ink sm:px-8">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em]">{MONTHS[feature.month - 1]}</span>
            <span className="font-display text-[clamp(4.5rem,12vw,8rem)] leading-[0.85]">{feature.day}</span>
            <span className="font-mono text-xs font-bold">{feature.year}</span>
          </div>
          <div className="flex min-w-0 flex-col justify-between gap-4 p-5 sm:p-6">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-studio-muted">
                {kindLabel(feature)} · {yearsOn} {yearsOn === 1 ? "year" : "years"} {exact.length ? "ago today" : "on"}
              </p>
              <p className="font-display mt-2 text-3xl leading-[0.95] uppercase sm:text-4xl">{feature.title}</p>
              {feature.kind === "moment" && feature.body ? (
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-studio-muted">{feature.body}</p>
              ) : null}
            </div>
            <span className="font-mono text-xs font-bold uppercase tracking-wider underline decoration-studio-spot decoration-2 underline-offset-4">
              Open in the archive →
            </span>
          </div>
          {exact.length > 1 ? (
            <p className="col-span-2 border-t border-studio-ink px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-studio-muted">
              Also today: {exact.slice(1).map((a) => a.title).join(" · ")}
            </p>
          ) : null}
        </Link>

        {/* Coming up */}
        <div>
          <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-widest text-studio-muted">Coming up</p>
          <ol className="divide-y divide-studio-ink/15 border-y border-studio-ink">
            {upcoming.map(({ item, inDays }) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="grid min-h-14 grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-3 py-3 hover:bg-white focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-studio-ink"
                >
                  <span className="font-mono text-xs font-bold uppercase">{formatMonthDay(item.month, item.day).replace(/(\w{3})\w*$/, "$1")}</span>
                  <span className="min-w-0">
                    <span className="font-display block truncate text-xl uppercase leading-tight">{item.title}</span>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-studio-muted">
                      {kindLabel(item)} · {item.year}
                    </span>
                  </span>
                  <span className="font-mono text-xs font-bold whitespace-nowrap">in {inDays}d</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Year ruler */}
      <div className="mt-4 overflow-x-auto pt-14 pb-2" role="group" aria-label="Every dated anniversary in the archive, across the year">
        <div className="relative mx-4 min-w-[720px]" style={{ height: `${BASE_REM + laneCount * LANE_REM}rem` }}>
          {/* month columns */}
          <div className="absolute inset-x-0 bottom-0 flex h-10 border-t border-studio-ink">
            {MONTHS.map((m, i) => (
              <div
                key={m}
                className={`border-l border-studio-ink/25 pt-2 pl-1.5 font-mono text-[10px] font-bold uppercase tracking-wider ${i + 1 === month ? "text-studio-ink" : "text-studio-muted"}`}
                style={{ width: `${((MONTH_START[i + 1] ?? 365) - MONTH_START[i]) / 3.65}%` }}
              >
                {m}
              </div>
            ))}
          </div>
          {/* today line */}
          <div className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-studio-spot" style={{ left: pct(todayDoy) }}>
            <span className="absolute -top-0.5 right-1 bg-studio-spot px-1 font-mono text-[9px] font-bold uppercase text-studio-ink">Today</span>
          </div>
          {/* markers */}
          {anniversaries.map((a) => (
            <Link
              key={a.key}
              href={a.href}
              aria-label={`${a.title}, ${formatMonthDay(a.month, a.day)} ${a.year}`}
              className="group absolute flex size-11 -translate-x-1/2 items-center justify-center focus-visible:outline-none"
              style={{ left: pct(dayOfYear(a.month, a.day)), bottom: `${BASE_REM + (lanes.get(a.key) ?? 0) * LANE_REM}rem` }}
            >
              <span
                className={`size-3 border-2 border-studio-ink transition-transform group-hover:scale-150 group-focus-visible:scale-150 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-studio-ink motion-reduce:transform-none ${
                  a.kind === "album" ? "bg-studio-ink" : "bg-studio-paper"
                }`}
              />
              <span className={`pointer-events-none absolute bottom-full z-10 hidden whitespace-nowrap ${edge(a)} bg-studio-ink px-2 py-1 font-mono text-[10px] font-bold uppercase text-studio-paper group-hover:block group-focus-visible:block`}>
                {a.title} · {a.day} {MONTHS[a.month - 1]} {a.year}
              </span>
            </Link>
          ))}
        </div>
      </div>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[10px] uppercase tracking-wider text-studio-muted">
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 bg-studio-ink" /> Release</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 border-2 border-studio-ink" /> Moment</span>
        <span>{anniversaries.length} dated events</span>
      </p>
    </StudioSection>
  );
}
