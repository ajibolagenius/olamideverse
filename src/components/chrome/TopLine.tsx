"use client";

import { useSyncExternalStore } from "react";
import { X } from "@phosphor-icons/react";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import { getHolidayBannerCopy, isHolidayBannerActive } from "@/lib/seasonal";

/**
 * One slim line above the header: the seasonal greeting on the left (when in
 * season and not dismissed) and the disclaimer on the right, always. The ✕
 * only hides the greeting; the disclaimer never goes away.
 */
const DISMISS_KEY = "ov:holiday-banner-dismissed";
const DISMISS_EVENT = "ov:holiday-banner-change";

function subscribe(onChange: () => void) {
  window.addEventListener(DISMISS_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(DISMISS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// Fallback when session storage is blocked: dismissed for this page session.
let dismissedInMemory = false;

function seasonalVisible(): boolean {
  if (!isHolidayBannerActive(new Date()) || dismissedInMemory) return false;
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) !== "1";
  } catch {
    return true;
  }
}

export default function TopLine({ text, highlight }: { text: string; highlight: string }) {
  const seasonal = useSyncExternalStore(subscribe, seasonalVisible, () => false);
  const copy = seasonal ? getHolidayBannerCopy(new Date()) : null;
  const parts = highlight && text.includes(highlight) ? text.split(highlight) : null;

  const dismiss = () => {
    dismissedInMemory = true;
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // private mode: it just comes back next visit
    }
    window.dispatchEvent(new Event(DISMISS_EVENT));
  };

  return (
    <div className="relative bg-ink text-paper">
      {copy && (
        <div
          aria-hidden="true"
          className="h-[2px] w-full"
          style={{ backgroundImage: "repeating-linear-gradient(135deg, var(--color-danfo) 0 8px, transparent 8px 16px)" }}
        />
      )}
      <div className="mx-auto flex min-h-7 max-w-7xl items-center gap-3 px-4 font-mono text-[0.62rem] tracking-[0.08em] uppercase sm:px-8">
        {copy && (
          <div role="region" aria-label="Seasonal greeting" className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 bg-danfo px-1.5 py-px font-bold tracking-[0.12em] text-ink">{copy.tag}</span>
            <span className="hidden truncate normal-case tracking-normal text-paper/80 md:inline">{copy.message}</span>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss seasonal greeting"
              className="grid size-7 shrink-0 place-items-center text-paper/60 transition-colors hover:text-danfo"
            >
              <X weight={OV_ICON_WEIGHT} className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        )}
        <p className={`min-w-0 flex-1 py-1.5 leading-snug text-paper/70 sm:truncate ${copy ? "text-right" : "text-center"}`}>
          {parts ? (
            <>
              {parts[0]}
              <b className="font-bold text-danfo">{highlight}</b>
              {parts[1]}
            </>
          ) : (
            text
          )}
        </p>
      </div>
    </div>
  );
}
