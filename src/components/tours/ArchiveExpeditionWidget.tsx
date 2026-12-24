"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, CaretDown, Check, Compass, X } from "@phosphor-icons/react";
import { usePlayer } from "@/components/player/PlayerDock";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import {
  ACTS_EVENT,
  COMPLETED_ACTS_KEY,
  getSavedTourProgress,
  startArchiveOrientationTour,
  startLandingPageTour,
  startStoryAct,
} from "@/lib/tours";

const STORY_ACTS = [
  { id: "act-1", title: "The Bariga Gamble", years: "2010" },
  { id: "act-2", title: "The Rebel Label", years: "2012–13" },
  { id: "act-3", title: "Street King", years: "2014–17" },
  { id: "act-4", title: "The Empire Deal", years: "2018–20" },
  { id: "act-5", title: "Going Global", years: "2021–23" },
  { id: "act-6", title: "The Living Legacy", years: "2024–" },
];

const TIP_KEY = "ov-tour-tip-seen";

type ActsState = { done: string[]; paused: { id: string; step: number; total: number } | null };
const EMPTY: ActsState = { done: [], paused: null };

let cache: { raw: string; state: ActsState } | null = null;
function readActs(): ActsState {
  try {
    const done = localStorage.getItem(COMPLETED_ACTS_KEY) ?? "[]";
    let paused: ActsState["paused"] = null;
    for (const act of STORY_ACTS) {
      const p = getSavedTourProgress(`act-${act.id}`);
      if (p && p.step < p.total) {
        paused = { id: act.id, ...p };
        break;
      }
    }
    const raw = done + JSON.stringify(paused);
    if (cache?.raw !== raw) cache = { raw, state: { done: JSON.parse(done), paused } };
    return cache.state;
  } catch {
    return EMPTY;
  }
}
function subscribeActs(cb: () => void) {
  window.addEventListener(ACTS_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(ACTS_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export default function ArchiveExpeditionWidget() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const player = usePlayer();
  const { done, paused } = useSyncExternalStore(subscribeActs, readActs, () => EMPTY);
  const [open, setOpen] = useState(false);
  const [actsOpen, setActsOpen] = useState(false);
  const [tip, setTip] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const actsId = useId();

  // One small hint on a first visit, after the page has settled.
  const tipTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    try {
      if (localStorage.getItem(TIP_KEY)) return;
    } catch {
      // storage blocked: still show the tip once this visit
    }
    tipTimer.current = window.setTimeout(() => setTip(true), 4000);
    return () => window.clearTimeout(tipTimer.current);
  }, []);
  const dismissTip = () => {
    window.clearTimeout(tipTimer.current);
    setTip(false);
    try {
      localStorage.setItem(TIP_KEY, "1");
    } catch {
      // dismissal still holds in state for this visit
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    const onPointer = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !btnRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  const run = (fn: () => void) => {
    setOpen(false);
    dismissTip();
    fn();
  };

  // Bottom-left, clear of the player dock; on phones the dock is full-width,
  // so lift above it while a track is mounted.
  const position = player.track
    ? "bottom-[min(52vh,23rem)] left-4 sm:bottom-[max(1rem,env(safe-area-inset-bottom))]"
    : "bottom-[max(1rem,env(safe-area-inset-bottom))] left-4";
  const doneCount = done.length;

  return (
    <div className={`fixed ${position} z-40 flex flex-col items-start gap-2`}>
      {open ? (
        <aside
          ref={panelRef}
          aria-label="Tours"
          className={`ov-menu-in w-[min(18rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain ${player.track ? "max-h-[calc(100dvh-min(52vh,23rem)-5rem)] sm:max-h-[calc(100dvh-6rem)]" : "max-h-[calc(100dvh-6rem)]"} border-2 border-ink bg-paper text-ink shadow-paste`}
          data-lenis-prevent
        >
          <div className="flex items-center justify-between border-b border-ink/15 py-1 pr-1 pl-4">
            <p className="font-mono text-[0.65rem] tracking-[0.14em] uppercase text-ink-soft">Tours</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close tours"
              className="grid size-11 place-items-center hover:bg-ink/5"
            >
              <X size={16} weight={OV_ICON_WEIGHT} aria-hidden />
            </button>
          </div>

          <button
            type="button"
            onClick={() => run(() => (isHome ? startLandingPageTour() : startArchiveOrientationTour()))}
            className="group flex w-full items-center gap-3 bg-danfo px-4 py-3 text-left transition-colors hover:bg-danfo/85"
          >
            <span className="flex-1">
              <span className="block text-sm font-bold">{isHome ? "Quick tour of this page" : "Quick tour"}</span>
              <span className="block text-xs text-ink/70">About a minute</span>
            </span>
            <ArrowRight size={18} weight="bold" aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </button>

          {paused ? (
            <button
              type="button"
              onClick={() => run(() => startStoryAct(paused.id, paused.step - 1))}
              className="flex min-h-11 w-full items-center justify-between border-t border-ink/15 px-4 text-left text-sm font-semibold hover:bg-ink/5"
            >
              Resume {STORY_ACTS.find((a) => a.id === paused.id)?.title}
              <span className="font-mono text-xs text-ink-soft">
                {paused.step} / {paused.total}
              </span>
            </button>
          ) : null}

          <button
            type="button"
            aria-expanded={actsOpen}
            aria-controls={actsId}
            onClick={() => setActsOpen((v) => !v)}
            className="flex min-h-11 w-full items-center gap-2 border-t border-ink/15 px-4 text-left text-sm font-semibold hover:bg-ink/5"
          >
            <span className="flex-1">The story in six acts</span>
            <span className="font-mono text-xs text-ink-soft tabular-nums">
              {doneCount} / {STORY_ACTS.length}
            </span>
            <CaretDown size={12} weight="bold" aria-hidden className={actsOpen ? "rotate-180" : ""} />
          </button>
          {actsOpen ? (
            <ol id={actsId} data-lenis-prevent className="max-h-64 overflow-y-auto border-t border-ink/15 py-1">
              {STORY_ACTS.map((act, i) => {
                const isDone = done.includes(act.id);
                return (
                  <li key={act.id}>
                    <button
                      type="button"
                      onClick={() => run(() => startStoryAct(act.id))}
                      className="flex min-h-11 w-full items-center gap-3 px-4 text-left text-sm hover:bg-ink/5"
                    >
                      <span
                        className={`grid size-5 shrink-0 place-items-center font-mono text-[0.65rem] ${
                          isDone ? "bg-ink text-danfo" : "border border-ink/40 text-ink-soft"
                        }`}
                      >
                        {isDone ? <Check size={11} weight="bold" aria-label="Done" /> : i + 1}
                      </span>
                      <span className="flex-1">{act.title}</span>
                      <span className="font-mono text-[0.65rem] text-ink-soft">{act.years}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : null}
        </aside>
      ) : tip ? (
        <div role="status" className="ov-menu-in flex items-center gap-1 border-2 border-ink bg-paper py-1 pr-1 pl-3 text-sm shadow-paste">
          <button type="button" onClick={() => run(() => (isHome ? startLandingPageTour() : startArchiveOrientationTour()))} className="min-h-9 font-semibold underline decoration-danfo decoration-2 underline-offset-4">
            New here? Take the 1-minute tour
          </button>
          <button type="button" onClick={dismissTip} aria-label="Dismiss" className="grid size-9 place-items-center hover:bg-ink/5">
            <X size={14} weight={OV_ICON_WEIGHT} aria-hidden />
          </button>
        </div>
      ) : null}

      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          dismissTip();
        }}
        aria-label={`Tours, ${doneCount} of ${STORY_ACTS.length} acts done`}
        className="group flex min-h-11 min-w-11 items-center justify-center border-2 border-ink bg-danfo p-2.5 text-xs font-bold tracking-wider uppercase text-ink shadow-paste-sm transition-transform hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transition-none"
      >
        <Compass
          weight={OV_ICON_WEIGHT}
          className="h-5 w-5 shrink-0 transition-transform group-hover:rotate-45 motion-reduce:transition-none"
        />
        {/* Icon-only until hovered or keyboard-focused; a tap opens the panel. */}
        <span
          aria-hidden="true"
          className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-[max-width,opacity,margin] duration-300 group-hover:ml-2 group-hover:max-w-32 group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:max-w-32 group-focus-visible:opacity-100 motion-reduce:transition-none"
        >
          Tour
        </span>
      </button>
    </div>
  );
}
