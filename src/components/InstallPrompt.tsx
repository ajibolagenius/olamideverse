"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/** Footer strip: hidden for the rest of the session after "Not now". */
const DISMISSED_KEY = "ov-install-dismissed";
/** Toast nudge: snooze timestamp, lifetime show count, installed flag. */
const SNOOZE_KEY = "ov-install-snooze";
const SHOWN_KEY = "ov-install-shown";
const DONE_KEY = "ov-install-done";
const PAGEVIEW_KEY = "ov-install-pv";

const SNOOZE_MS = 3 * 24 * 60 * 60 * 1000;
const MAX_SHOWS = 3;
const ENGAGED_MS = 45_000;
const JITTER_MS = 20_000;

type StoreName = "localStorage" | "sessionStorage";
// The storage getter itself can throw when storage is blocked, so resolve it inside try.
function read(store: StoreName, key: string): string | null {
  try {
    return window[store].getItem(key);
  } catch {
    return null;
  }
}
function write(store: StoreName, key: string, value: string) {
  try {
    window[store].setItem(key, value);
  } catch {
    // storage blocked: the nudge just behaves as first-visit
  }
}

function isIosSafari() {
  const ua = navigator.userAgent;
  const ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  return ios && !/crios|fxios|edgios/i.test(ua);
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

const noSubscribe = () => () => {};
/** Read a browser-only fact without a hydration mismatch (false on the server). */
function useBrowserFlag(get: () => boolean) {
  return useSyncExternalStore(noSubscribe, get, () => false);
}

export default function InstallPrompt() {
  const pathname = usePathname();
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const ios = useBrowserFlag(isIosSafari);
  const standalone = useBrowserFlag(isStandalone);
  const dismissedEarlier = useBrowserFlag(() => Boolean(read("sessionStorage", DISMISSED_KEY)));
  const [dismissedNow, setDismissedNow] = useState(false);
  const stripOpen = !dismissedEarlier && !dismissedNow;
  const [toast, setToast] = useState(false);
  const armed = useRef(false);

  useEffect(() => {
    if (isStandalone()) return;
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onInstalled = () => {
      write("localStorage", DONE_KEY, "1");
      setEvent(null);
      setToast(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const canInstall = !standalone && (Boolean(event) || ios);

  // Bridge for the "Install app" buttons in the header drawer and footer:
  // they show only while <html data-ov-installable> is set, and fire ov:install.
  useEffect(() => {
    const root = document.documentElement;
    if (canInstall) root.dataset.ovInstallable = "";
    else delete root.dataset.ovInstallable;
    const onAsk = () => {
      if (event) void install();
      else setToast(true);
    };
    window.addEventListener("ov:install", onAsk);
    return () => window.removeEventListener("ov:install", onAsk);
  });

  // Occasional, earned nudge: after the 2nd page view this session, 45s on a
  // page, or the first time something is played; plus a random 0–20s delay.
  // Never while snoozed, never more than 3 times, never once installed.
  useEffect(() => {
    if (!canInstall || armed.current) return;
    if (read("localStorage", DONE_KEY)) return;
    if (Number(read("localStorage", SNOOZE_KEY) ?? 0) > Date.now()) return;
    if (Number(read("localStorage", SHOWN_KEY) ?? 0) >= MAX_SHOWS) return;

    const views = Number(read("sessionStorage", PAGEVIEW_KEY) ?? 0) + 1;
    write("sessionStorage", PAGEVIEW_KEY, String(views));

    let jitter: number | undefined;
    const fire = () => {
      if (armed.current) return;
      armed.current = true;
      jitter = window.setTimeout(() => {
        if (Number(read("localStorage", SNOOZE_KEY) ?? 0) > Date.now()) return;
        write("localStorage", SHOWN_KEY, String(Number(read("localStorage", SHOWN_KEY) ?? 0) + 1));
        setToast(true);
      }, Math.random() * JITTER_MS);
    };

    if (views >= 2) fire();
    const engaged = window.setTimeout(fire, ENGAGED_MS);
    const dock = new MutationObserver(() => {
      if (document.body.classList.contains("ov-dock-open")) fire();
    });
    dock.observe(document.body, { attributes: true, attributeFilter: ["class"] });

    return () => {
      window.clearTimeout(engaged);
      dock.disconnect();
      if (!armed.current) window.clearTimeout(jitter);
    };
  }, [canInstall, pathname]);

  async function install() {
    if (!event) return;
    await event.prompt();
    const { outcome } = await event.userChoice;
    if (outcome === "accepted") write("localStorage", DONE_KEY, "1");
    setEvent(null);
    setToast(false);
  }

  function dismissStrip() {
    write("sessionStorage", DISMISSED_KEY, "1");
    setDismissedNow(true);
  }

  function snoozeToast() {
    write("localStorage", SNOOZE_KEY, String(Date.now() + SNOOZE_MS));
    setToast(false);
  }

  if (!canInstall) return null;

  const iosSteps = (
    <>
      Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.
    </>
  );

  return (
    <>
      {stripOpen && (
        <div className="border-t border-[#0E0D0C]/20 bg-[#E4DDD0] px-5 py-3 text-[#0E0D0C] sm:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[0.75rem] leading-snug">
              Keep the archive on your home screen — visited monograph pages read offline.
              {ios && <span className="block sm:inline"> {iosSteps}</span>}
            </p>
            <div className="flex shrink-0 gap-2">
              {event && (
                <button
                  type="button"
                  onClick={install}
                  className="ov-btn ov-btn-danfo min-h-11 px-3 py-1.5 font-mono text-[0.7rem] font-bold tracking-[0.08em] uppercase"
                >
                  Install
                </button>
              )}
              <button
                type="button"
                onClick={dismissStrip}
                className="min-h-11 border border-[#0E0D0C] bg-[#F3EFE7] px-3 py-1.5 font-mono text-[0.7rem] font-bold tracking-[0.08em] uppercase text-[#0E0D0C] transition-colors hover:bg-white"
              >
                Not now
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="ov-install-toast ov-toast-in fixed left-4 z-40 w-[min(22rem,calc(100vw-2rem))] border-2 border-[#0E0D0C] bg-[#F3EFE7] p-4 text-[#0E0D0C] shadow-[5px_5px_0_#0E0D0C]"
        >
          <p className="font-display text-xl uppercase leading-none">Take the archive with you</p>
          <p className="mt-2 text-sm leading-snug text-[#0E0D0C]/80">
            Install OlamideVerse. It opens like an app, and pages you&apos;ve read work offline.
            {ios && <span className="mt-1 block font-mono text-xs">{iosSteps}</span>}
          </p>
          <div className="mt-3 flex gap-2">
            {event && (
              <button
                type="button"
                onClick={install}
                className="ov-btn ov-btn-danfo min-h-11 flex-1 px-3 font-mono text-xs font-bold tracking-[0.08em] uppercase"
              >
                Install
              </button>
            )}
            <button
              type="button"
              onClick={snoozeToast}
              className="min-h-11 flex-1 border-2 border-[#0E0D0C] bg-white px-3 font-mono text-xs font-bold tracking-[0.08em] uppercase"
            >
              {event ? "Not now" : "Got it"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
