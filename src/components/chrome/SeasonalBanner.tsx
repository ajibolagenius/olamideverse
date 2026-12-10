"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Sparkle, X } from "@phosphor-icons/react";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import { getHolidayBannerCopy, isHolidayBannerActive } from "@/lib/seasonal";

const DISMISS_KEY = "ov:holiday-banner-dismissed";
const DISMISS_EVENT = "ov:holiday-banner-change";
const BANNER_HEIGHT_VAR = "--ov-seasonal-banner-h";

function subscribe(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => onStoreChange();
  window.addEventListener(DISMISS_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(DISMISS_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function getClientSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  if (!isHolidayBannerActive(new Date())) return false;
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) !== "1";
  } catch {
    return true;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

export default function SeasonalBanner() {
  const bannerRef = useRef<HTMLDivElement>(null);
  const visible = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    const root = document.documentElement;
    if (!visible) {
      root.style.setProperty(BANNER_HEIGHT_VAR, "0px");
      return;
    }

    const el = bannerRef.current;
    if (!el) return;

    const syncHeight = () => {
      root.style.setProperty(BANNER_HEIGHT_VAR, `${el.offsetHeight}px`);
    };

    syncHeight();

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncHeight) : null;
    ro?.observe(el);
    window.addEventListener("resize", syncHeight);

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", syncHeight);
      root.style.setProperty(BANNER_HEIGHT_VAR, "0px");
    };
  }, [visible]);

  if (!visible) return null;

  const { badge, message, shortMessage } = getHolidayBannerCopy(new Date());

  const handleDismiss = () => {
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore storage failure in private browsing
    }
    window.dispatchEvent(new Event(DISMISS_EVENT));
  };

  return (
    <div
      ref={bannerRef}
      role="region"
      aria-label="Christmas and New Year greeting"
      className="sticky top-0 z-[45] border-b border-danfo/60 bg-palm px-3 py-1.5 text-paper sm:px-4 sm:py-2"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:justify-center sm:gap-2.5">
          <span className="inline-flex shrink-0 items-center gap-1 border border-danfo/70 bg-ink px-1.5 py-0.5 font-mono text-[0.58rem] font-bold uppercase tracking-wider text-danfo sm:px-2 sm:text-[0.65rem]">
            <Sparkle weight={OV_ICON_WEIGHT} className="h-3 w-3" aria-hidden="true" />
            <span>{badge}</span>
          </span>
          <p className="text-left text-[0.72rem] font-medium leading-snug text-paper sm:hidden">
            {shortMessage}
          </p>
          <p className="hidden text-center text-[0.8rem] font-medium leading-snug text-paper sm:inline">
            {message}
          </p>
          <Sparkle
            weight={OV_ICON_WEIGHT}
            className="hidden h-3.5 w-3.5 shrink-0 text-danfo sm:inline"
            aria-hidden="true"
          />
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss seasonal greeting"
          className="flex h-7 w-7 shrink-0 items-center justify-center border border-paper/30 text-paper transition-colors hover:border-paper hover:bg-ink hover:text-danfo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
        >
          <X weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
