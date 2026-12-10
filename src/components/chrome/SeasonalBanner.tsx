"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { X } from "@phosphor-icons/react";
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

  const { tag, message, shortMessage } = getHolidayBannerCopy(new Date());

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
      className="sticky top-0 z-[45] border-b border-[#F5B301]/70 bg-[#1E1311] text-[#F4EFE6]"
    >
      {/* 3px Lagos Danfo / concert wristband diagonal stripe */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, #F5B301 0 10px, #C8451B 10px 20px)",
        }}
      />

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 sm:px-4 sm:py-2">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:justify-center sm:gap-3">
          <span className="shrink-0 bg-[#F5B301] px-1.5 py-0.5 font-mono text-[0.6rem] font-bold uppercase tracking-widest text-[#181410]">
            {tag}
          </span>
          <p className="text-left text-[0.73rem] font-medium leading-snug text-[#F4EFE6] sm:hidden">
            {shortMessage}
          </p>
          <p className="hidden text-center text-[0.8rem] font-medium leading-snug text-[#F4EFE6] sm:inline">
            {message}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss seasonal greeting"
          className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#F4EFE6]/30 text-[#F4EFE6] transition-colors hover:border-[#F5B301] hover:bg-[#F5B301] hover:text-[#181410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B301]"
        >
          <X weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
