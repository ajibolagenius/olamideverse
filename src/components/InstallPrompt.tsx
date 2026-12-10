"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISSED_KEY = "ov-install-dismissed";

export default function InstallPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    try {
      if (sessionStorage.getItem(DISMISSED_KEY)) return;
    } catch {
      return;
    }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onInstalled = () => setEvent(null);

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!event) return null;

  function dismiss() {
    try {
      sessionStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // ignore
    }
    setEvent(null);
  }

  async function install() {
    if (!event) return;
    await event.prompt();
    await event.userChoice;
    setEvent(null);
  }

  return (
    <div className="border-t border-[#0E0D0C]/20 bg-[#E4DDD0] px-5 py-3 text-[#0E0D0C] sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[0.75rem] leading-snug">
          Keep the archive on your home screen — visited monograph pages read offline.
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={install}
            className="ov-btn ov-btn-danfo px-3 py-1.5 font-mono text-[0.7rem] font-bold tracking-[0.08em] uppercase"
          >
            Install
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="border border-[#0E0D0C] bg-[#F3EFE7] px-3 py-1.5 font-mono text-[0.7rem] font-bold tracking-[0.08em] uppercase text-[#0E0D0C] transition-colors hover:bg-white"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
