"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import {
  O2_SHOW_DATE_LABEL,
  O2_SHOW_TITLE,
  O2_SHOW_VENUE,
  getCountdownParts,
} from "@/lib/show-countdown";

let cachedBucket = Math.floor(Date.now() / 1000);

function subscribe(onStoreChange: () => void): () => void {
  const interval = window.setInterval(() => {
    cachedBucket = Math.floor(Date.now() / 1000);
    onStoreChange();
  }, 1000);
  return () => window.clearInterval(interval);
}

function getClientSnapshot(): number {
  return cachedBucket * 1000;
}

// Keep SSR markup deterministic; client takes over on hydrate.
function getServerSnapshot(): number {
  return 0;
}

export default function O2ShowCountdown() {
  const nowMs = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  // Avoid flashing placeholder zeroes before hydration completes.
  if (nowMs === 0) return null;

  const parts = getCountdownParts(nowMs);
  if (!parts.active) return null;

  const units = [
    { label: "Days", value: String(parts.days) },
    { label: "Hours", value: String(parts.hours).padStart(2, "0") },
    { label: "Min", value: String(parts.minutes).padStart(2, "0") },
    { label: "Sec", value: String(parts.seconds).padStart(2, "0") },
  ];

  return (
    <div
      role="region"
      aria-label="Olamide O2 Arena show countdown"
      className="border border-[#F4EFE6]/22 bg-[#161412] px-5 py-4 text-[#F4EFE6] sm:px-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[#F4EFE6]">{O2_SHOW_TITLE}</p>
          <p className="mt-0.5 text-xs text-[#F4EFE6]/70">
            {O2_SHOW_VENUE} · {O2_SHOW_DATE_LABEL}
          </p>
        </div>

        {parts.liveNow ? (
          <div className="flex items-center gap-4">
            <span className="bg-[#F5B301] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#0E0D0C]">
              Show night in London
            </span>
            <Link
              href="/impact"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5B301] hover:underline"
            >
              London on map <ArrowRight size={13} weight={OV_ICON_WEIGHT} aria-hidden />
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-5 sm:gap-6">
            <div className="flex items-baseline gap-4 tabular-nums">
              {units.map((u) => (
                <div key={u.label} className="text-center">
                  <span className="font-display block text-2xl leading-none text-[#F5B301] sm:text-3xl">
                    {u.value}
                  </span>
                  <span className="mt-1 block text-[0.65rem] uppercase tracking-wider text-[#F4EFE6]/65">
                    {u.label}
                  </span>
                </div>
              ))}
            </div>

            <Link
              href="/impact"
              className="inline-flex items-center gap-1 border border-[#F4EFE6]/25 px-3 py-1.5 text-xs font-semibold text-[#F4EFE6] transition-colors hover:border-[#F5B301] hover:text-[#F5B301]"
            >
              Route map <ArrowRight size={13} weight={OV_ICON_WEIGHT} aria-hidden />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
