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

function getServerSnapshot(): number {
  return 0;
}

export default function O2ShowCountdown() {
  const nowMs = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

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
      data-tour="o2-countdown"
      aria-label="Olamide O2 Arena show countdown"
      className="border-3 border-danfo bg-[#1E1914] px-5 py-4 text-paper shadow-[4px_4px_0_var(--color-danfo)] sm:px-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-xl uppercase tracking-wide text-paper">
            {O2_SHOW_TITLE}
          </p>
          <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            {O2_SHOW_VENUE} · {O2_SHOW_DATE_LABEL}
          </p>
        </div>

        {parts.liveNow ? (
          <div className="flex items-center gap-4">
            <span className="border-2 border-ink bg-danfo px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-ink">
              Show night in London
            </span>
            <Link
              href="/impact"
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-danfo hover:underline"
            >
              Route map <ArrowRight size={13} weight={OV_ICON_WEIGHT} aria-hidden />
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-5 sm:gap-6">
            <div className="flex items-baseline gap-4 tabular-nums">
              {units.map((u) => (
                <div key={u.label} className="text-center">
                  <span className="font-display block text-3xl leading-none text-danfo sm:text-4xl">
                    {u.value}
                  </span>
                  <span className="mt-1 block text-[0.65rem] font-bold uppercase tracking-wider text-ink-muted">
                    {u.label}
                  </span>
                </div>
              ))}
            </div>

            <Link
              href="/impact"
              className="inline-flex items-center gap-1 border-2 border-paper/40 px-3 py-2 text-xs font-bold uppercase tracking-wider text-paper transition-colors hover:border-danfo hover:bg-danfo hover:text-ink"
            >
              Route map <ArrowRight size={13} weight={OV_ICON_WEIGHT} aria-hidden />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
