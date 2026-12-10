"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle,
  Circle,
  Compass,
  Minus,
  Play,
  X,
} from "@phosphor-icons/react";
import { usePlayer } from "@/components/player/PlayerDock";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import {
  getSavedTourProgress,
  startArchiveOrientationTour,
  startLandingPageTour,
  startStoryAct,
} from "@/lib/tours";

interface StoryAct {
  id: string;
  actNumber: number;
  title: string;
  subtitle: string;
  targetHref: string;
}

const STORY_ACTS: StoryAct[] = [
  {
    id: "act-1",
    actNumber: 1,
    title: "Act I · The Bariga Gamble (2010)",
    subtitle: "How a Bariga upstart bet everything on Yoruba street rap.",
    targetHref: "/biography",
  },
  {
    id: "act-2",
    actNumber: 2,
    title: "Act II · The Rebel Empire (2012–2013)",
    subtitle: "Founding YBNL Nation to prove the discovery was his own.",
    targetHref: "/albums",
  },
  {
    id: "act-3",
    actNumber: 3,
    title: "Act III · Street King Coronation (2014–2017)",
    subtitle: "An album a year, OLIC stadium headlines, and Shaku Shaku.",
    targetHref: "/media",
  },
  {
    id: "act-4",
    actNumber: 4,
    title: "Act IV · The Empire Matrix (2018–2020)",
    subtitle: "Joint venture with Empire and raising Fireboy DML & Asake.",
    targetHref: "/influence",
  },
  {
    id: "act-5",
    actNumber: 5,
    title: "Act V · The Transit Corridor (2021–2023)",
    subtitle: "From Bariga Origin 01 to OVO Wembley and world stages.",
    targetHref: "/impact",
  },
  {
    id: "act-6",
    actNumber: 6,
    title: "Act VI · The Living Legacy (2024–Present)",
    subtitle: "1B+ Spotify streams, Olamidé LP sweep, and Time and Space.",
    targetHref: "/snippets",
  },
];

export default function ArchiveExpeditionWidget() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const player = usePlayer();
  const hasActiveTrack = Boolean(player.track);

  const [minimized, setMinimized] = useState(true);
  const [compact, setCompact] = useState(false);
  const [closed, setClosed] = useState(false);
  const [completedActs, setCompletedActs] = useState<string[]>([]);
  const [resumeActId, setResumeActId] = useState<string | null>(null);
  const [resumeStep, setResumeStep] = useState<number>(1);
  const [resumeTotal, setResumeTotal] = useState<number>(3);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      try {
        const stored = localStorage.getItem("ov-completed-acts");
        if (stored) {
          setCompletedActs(JSON.parse(stored));
        }

        for (const act of STORY_ACTS) {
          const progress = getSavedTourProgress(`act-${act.id}`);
          if (progress && progress.step < progress.total) {
            setResumeActId(act.id);
            setResumeStep(progress.step);
            setResumeTotal(progress.total);
            break;
          }
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => cancelAnimationFrame(frameId);
  }, []);

  const toggleActCompleted = (actId: string) => {
    setCompletedActs((prev) => {
      const next = prev.includes(actId)
        ? prev.filter((id) => id !== actId)
        : [...prev, actId];
      try {
        localStorage.setItem("ov-completed-acts", JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const handleLaunchAct = (actId: string, startIndex = 0) => {
    startStoryAct(actId, startIndex);
    if (!completedActs.includes(actId)) {
      toggleActCompleted(actId);
    }
  };

  const completedCount = completedActs.length;
  const progressPercent = Math.round((completedCount / STORY_ACTS.length) * 100);

  // Position cleanly at bottom-right so it clears Next.js bottom-left badge,
  // and lift above PlayerDock whenever a track is mounted.
  const positionClass = hasActiveTrack
    ? "bottom-[min(52vh,23rem)] right-4"
    : "bottom-4 right-4";

  if (closed) {
    return (
      <button
        type="button"
        onClick={() => {
          setClosed(false);
          setMinimized(false);
        }}
        className={`fixed ${positionClass} z-40 flex items-center gap-2 border-3 border-ink bg-danfo px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-ink shadow-paste-sm transition-transform hover:-translate-y-0.5`}
        aria-label="Re-open Archive Tour Guide"
      >
        <Compass weight={OV_ICON_WEIGHT} className="h-4 w-4" />
        <span>Tour Guide</span>
      </button>
    );
  }

  return (
    <>
      {minimized ? (
        <div className={`fixed ${positionClass} z-40`}>
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="group flex items-center gap-2 border-3 border-ink bg-danfo px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink shadow-paste transition-transform hover:-translate-y-0.5"
            aria-label="Open Archive Tour & Expedition Guide"
          >
            <Compass
              weight={OV_ICON_WEIGHT}
              className="h-4 w-4 transition-transform group-hover:rotate-45"
            />
            <span>{isHome ? "Page Tour" : "Archive Tour"}</span>
            <span className="border-2 border-ink bg-ink px-1.5 py-0.5 font-mono text-[0.65rem] font-bold text-danfo tabular-nums">
              {completedCount}/{STORY_ACTS.length}
            </span>
          </button>
        </div>
      ) : (
        <aside
          role="region"
          aria-label="Archive Tour & Story Acts"
          className={`fixed ${positionClass} z-40 flex w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden border-3 border-ink bg-paper text-ink shadow-paste`}
        >
          {/* Saturated Danfo Yellow Header */}
          <div className="border-b-3 border-ink bg-danfo p-4 text-ink">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[0.65rem] font-bold uppercase tracking-wider text-ink/80">
                  <Compass weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                  <span>{isHome ? "LANDING PAGE GUIDE" : "ARCHIVE GUIDE"}</span>
                </div>
                <h2 className="font-display mt-0.5 text-2xl uppercase leading-none text-ink">
                  Bariga to the World
                </h2>
                <p className="mt-1 text-xs leading-snug text-ink/90">
                  Take the page tour or step through all six eras.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCompact(!compact)}
                  className="border-2 border-ink bg-white px-1.5 py-0.5 font-mono text-[0.62rem] font-bold uppercase text-ink hover:bg-danfo-tint"
                  aria-label={compact ? "Show detailed checklist" : "Switch to compact checklist"}
                >
                  {compact ? "Full" : "Mini"}
                </button>
                <button
                  type="button"
                  onClick={() => setMinimized(true)}
                  className="flex h-6 w-6 items-center justify-center border-2 border-ink bg-white text-ink hover:bg-danfo-tint"
                  aria-label="Minimize Tour Guide"
                >
                  <Minus weight="bold" className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setClosed(true)}
                  className="flex h-6 w-6 items-center justify-center border-2 border-ink bg-white text-ink hover:bg-danfo-tint"
                  aria-label="Close Tour Guide"
                >
                  <X weight="bold" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Primary Guided Tour CTA */}
            <div className="mt-3">
              <button
                type="button"
                onClick={() => {
                  setMinimized(true);
                  if (isHome) {
                    startLandingPageTour();
                  } else {
                    startArchiveOrientationTour();
                  }
                }}
                className="flex w-full items-center justify-between border-3 border-ink bg-ink px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-danfo shadow-paste-sm transition-transform hover:-translate-y-0.5"
              >
                <span>
                  {isHome ? "Start Landing Page Tour" : "Start Archive Orientation"}
                </span>
                <ArrowRight weight="bold" className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3">
              <div className="relative h-2 w-full overflow-hidden border-2 border-ink bg-white">
                <div
                  className="h-full bg-ink transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="mt-1 flex items-center justify-between font-mono text-[0.64rem] font-bold uppercase tracking-wider text-ink">
                <span>{progressPercent}% EXPLORED</span>
                <span>
                  {completedCount} OF {STORY_ACTS.length} ACTS
                </span>
              </div>
            </div>
          </div>

          {resumeActId ? (
            <div className="flex items-center justify-between gap-2 border-b-2 border-ink bg-danfo-tint px-4 py-2">
              <span className="font-mono text-[0.65rem] font-bold uppercase tracking-wider text-ink">
                Paused · Step {resumeStep}/{resumeTotal}
              </span>
              <button
                type="button"
                onClick={() => handleLaunchAct(resumeActId, resumeStep - 1)}
                className="border-2 border-ink bg-ink px-2 py-0.5 font-mono text-[0.62rem] font-bold uppercase text-danfo"
              >
                Resume →
              </button>
            </div>
          ) : null}

          <div
            data-lenis-prevent
            className="max-h-[260px] divide-y divide-ink/15 overflow-y-auto bg-white p-2"
          >
            {STORY_ACTS.map((act) => {
              const isCompleted = completedActs.includes(act.id);

              if (compact) {
                return (
                  <div
                    key={act.id}
                    className={`flex items-center justify-between gap-2 p-2 ${
                      isCompleted ? "bg-paper-dim/50" : "hover:bg-paper-dim/30"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleActCompleted(act.id)}
                        className="shrink-0 text-ink hover:text-[#8A6400]"
                        aria-label={`Mark ${act.title} as ${isCompleted ? "incomplete" : "completed"}`}
                      >
                        {isCompleted ? (
                          <CheckCircle weight="fill" className="h-4 w-4 text-ink" />
                        ) : (
                          <Circle weight="bold" className="h-4 w-4 text-ink-soft" />
                        )}
                      </button>
                      <h3
                        className={`truncate text-xs font-bold leading-tight ${
                          isCompleted ? "text-ink/55 line-through" : "text-ink"
                        }`}
                      >
                        {act.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleLaunchAct(act.id)}
                      className="shrink-0 font-mono text-[0.62rem] font-bold uppercase text-[#8A6400] hover:underline"
                    >
                      Guide →
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={act.id}
                  className={`p-3 ${isCompleted ? "bg-paper-dim/40" : "hover:bg-paper-dim/30"}`}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleActCompleted(act.id)}
                      className="mt-0.5 shrink-0 text-ink hover:text-[#8A6400]"
                      aria-label={`Mark ${act.title} as ${isCompleted ? "incomplete" : "completed"}`}
                    >
                      {isCompleted ? (
                        <CheckCircle weight="fill" className="h-4 w-4 text-ink" />
                      ) : (
                        <Circle weight="bold" className="h-4 w-4 text-ink-soft" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`truncate text-xs font-bold leading-tight ${
                          isCompleted ? "text-ink/55 line-through" : "text-ink"
                        }`}
                      >
                        {act.title}
                      </h3>
                      <p className="mt-0.5 text-[0.7rem] leading-normal text-ink-soft">
                        {act.subtitle}
                      </p>

                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleLaunchAct(act.id)}
                          className="inline-flex items-center gap-1 font-mono text-[0.65rem] font-bold uppercase tracking-wider text-[#8A6400] hover:underline"
                        >
                          <Play weight="fill" className="h-2.5 w-2.5" />
                          <span>Launch Act</span>
                        </button>
                        <span className="text-ink/25">·</span>
                        <Link
                          href={act.targetHref}
                          className="font-mono text-[0.65rem] font-bold uppercase tracking-wider text-ink-soft hover:text-ink hover:underline"
                        >
                          Visit →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      )}
    </>
  );
}
