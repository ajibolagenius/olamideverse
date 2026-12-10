"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  startArchiveOrientationTour,
  startStoryAct,
  getSavedTourProgress,
} from "@/lib/tours";
import { OV_ICON_WEIGHT } from "@/lib/icons";
import {
  ArrowRight,
  CheckCircle,
  Circle,
  Compass,
  Minus,
  Play,
  X,
} from "@phosphor-icons/react";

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
    subtitle: "An album a year, OLIC stadium headlines, and the Shaku Shaku genesis.",
    targetHref: "/media",
  },
  {
    id: "act-4",
    actNumber: 4,
    title: "Act IV · The Empire Matrix (2018–2020)",
    subtitle: "Distribution joint venture with Empire and raising Fireboy DML & Asake.",
    targetHref: "/influence",
  },
  {
    id: "act-5",
    actNumber: 5,
    title: "Act V · The Transit Corridor (2021–2023)",
    subtitle: "From Bariga Mainland origin to London O2 Arena and world stages.",
    targetHref: "/impact",
  },
  {
    id: "act-6",
    actNumber: 6,
    title: "Act VI · The Living Legacy (2024–Present)",
    subtitle: "Billboard Global Power Player, Olamidé LP sweep, and Time and Space.",
    targetHref: "/snippets",
  },
];

export default function ArchiveExpeditionWidget() {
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

  if (closed) {
    return (
      <button
        type="button"
        onClick={() => {
          setClosed(false);
          setMinimized(false);
        }}
        className="fixed bottom-4 left-4 z-40 flex items-center gap-2 border border-[#F3EFE7]/30 bg-[#0E0D0C] px-3 py-2 font-mono text-[0.68rem] font-bold uppercase tracking-wider text-[#F3EFE7] shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-colors hover:border-[var(--color-spot)] hover:text-[var(--color-spot)]"
        aria-label="Re-open Archive Expedition"
      >
        <Compass weight={OV_ICON_WEIGHT} className="h-4 w-4 text-[var(--color-spot)]" />
        <span>Expedition</span>
      </button>
    );
  }

  return (
    <>
      {minimized ? (
        <div className="fixed bottom-4 left-4 z-40">
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="group flex items-center gap-2 border border-[#F3EFE7]/35 bg-[#0E0D0C] px-3.5 py-2 font-mono text-[0.68rem] font-bold uppercase tracking-wider text-[#F3EFE7] shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-colors hover:border-[var(--color-spot)]"
            aria-label="Open Archive Expedition Onboarding Checklist"
          >
            <Compass
              weight={OV_ICON_WEIGHT}
              className="h-4 w-4 text-[var(--color-spot)]"
            />
            <span className="hidden sm:inline">Archive Expedition</span>
            <span className="sm:hidden">Tour</span>
            <span className="bg-[var(--color-spot)] px-1.5 py-0.5 text-[0.62rem] font-bold text-[var(--color-spot-ink)] tabular-nums">
              {completedCount}/{STORY_ACTS.length}
            </span>
          </button>
        </div>
      ) : (
        <aside
          role="region"
          aria-label="Archive Expedition Storytelling Checklist"
          className="fixed bottom-4 left-4 z-40 flex w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden border border-[#F3EFE7]/30 bg-[#0E0D0C] text-[#F3EFE7] shadow-[0_18px_42px_rgba(0,0,0,0.5)]"
        >
          {/* Carbon Studio Header */}
          <div className="border-b border-[#F3EFE7]/18 bg-[#161412] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[var(--color-spot)]">
                  <Compass weight={OV_ICON_WEIGHT} className="h-3.5 w-3.5" />
                  <span>ARCHIVE EXPEDITION</span>
                </div>
                <h2 className="font-display mt-1 text-xl uppercase leading-none text-[#F3EFE7]">
                  Bariga to the World
                </h2>
                <p className="mt-1 text-xs leading-snug text-[#F3EFE7]/72">
                  Six storytelling acts across Olamide&rsquo;s living monograph.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCompact(!compact)}
                  className="border border-[#F3EFE7]/25 px-1.5 py-0.5 font-mono text-[0.6rem] font-bold uppercase text-[#F3EFE7] hover:border-[var(--color-spot)]"
                  aria-label={compact ? "Show detailed checklist" : "Switch to compact checklist"}
                >
                  {compact ? "Full" : "Mini"}
                </button>
                <button
                  type="button"
                  onClick={() => setMinimized(true)}
                  className="flex h-6 w-6 items-center justify-center border border-[#F3EFE7]/25 text-[#F3EFE7] hover:border-[var(--color-spot)]"
                  aria-label="Minimize Expedition"
                >
                  <Minus weight="bold" className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setClosed(true)}
                  className="flex h-6 w-6 items-center justify-center border border-[#F3EFE7]/25 text-[#F3EFE7] hover:border-[var(--color-spot)]"
                  aria-label="Close Expedition"
                >
                  <X weight="bold" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-3">
              <div className="relative h-1.5 w-full overflow-hidden border border-[#F3EFE7]/25 bg-[#0E0D0C]">
                <div
                  className="h-full bg-[var(--color-spot)] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="mt-1 flex items-center justify-between font-mono text-[0.62rem] font-bold uppercase tracking-wider text-[#F3EFE7]/65">
                <span>{progressPercent}% EXPLORED</span>
                <span>
                  {completedCount} OF {STORY_ACTS.length} ACTS
                </span>
              </div>
            </div>
          </div>

          {resumeActId ? (
            <div className="flex items-center justify-between gap-2 border-b border-[#F3EFE7]/15 bg-[#1D1B18] px-4 py-2">
              <span className="font-mono text-[0.65rem] font-bold uppercase tracking-wider text-[var(--color-spot)]">
                Paused · Step {resumeStep}/{resumeTotal}
              </span>
              <button
                type="button"
                onClick={() => handleLaunchAct(resumeActId, resumeStep - 1)}
                className="bg-[var(--color-spot)] px-2 py-0.5 font-mono text-[0.62rem] font-bold uppercase text-[var(--color-spot-ink)]"
              >
                Resume →
              </button>
            </div>
          ) : null}

          <div
            data-lenis-prevent
            className="max-h-[320px] divide-y divide-[#F3EFE7]/12 overflow-y-auto bg-[#0E0D0C] p-2"
          >
            {STORY_ACTS.map((act) => {
              const isCompleted = completedActs.includes(act.id);

              if (compact) {
                return (
                  <div
                    key={act.id}
                    className={`flex items-center justify-between gap-2 p-2 ${
                      isCompleted ? "opacity-60" : ""
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleActCompleted(act.id)}
                        className="shrink-0 text-[#F3EFE7] hover:text-[var(--color-spot)]"
                        aria-label={`Mark ${act.title} as ${isCompleted ? "incomplete" : "completed"}`}
                      >
                        {isCompleted ? (
                          <CheckCircle weight="fill" className="h-4 w-4 text-[var(--color-spot)]" />
                        ) : (
                          <Circle weight="bold" className="h-4 w-4 text-[#F3EFE7]/55" />
                        )}
                      </button>
                      <h3 className="truncate text-xs font-bold leading-tight text-[#F3EFE7]">
                        {act.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleLaunchAct(act.id)}
                      className="shrink-0 font-mono text-[0.62rem] font-bold uppercase text-[var(--color-spot)] hover:underline"
                    >
                      Guide →
                    </button>
                  </div>
                );
              }

              return (
                <div key={act.id} className="p-3">
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleActCompleted(act.id)}
                      className="mt-0.5 shrink-0 text-[#F3EFE7] hover:text-[var(--color-spot)]"
                      aria-label={`Mark ${act.title} as ${isCompleted ? "incomplete" : "completed"}`}
                    >
                      {isCompleted ? (
                        <CheckCircle weight="fill" className="h-4 w-4 text-[var(--color-spot)]" />
                      ) : (
                        <Circle weight="bold" className="h-4 w-4 text-[#F3EFE7]/55" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`truncate text-xs font-bold leading-tight ${
                          isCompleted ? "text-[#F3EFE7]/55 line-through" : "text-[#F3EFE7]"
                        }`}
                      >
                        {act.title}
                      </h3>
                      <p className="mt-0.5 text-[0.7rem] leading-normal text-[#F3EFE7]/68">
                        {act.subtitle}
                      </p>

                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleLaunchAct(act.id)}
                          className="inline-flex items-center gap-1 font-mono text-[0.64rem] font-bold uppercase tracking-wider text-[var(--color-spot)] hover:underline"
                        >
                          <Play weight="fill" className="h-2.5 w-2.5" />
                          <span>Launch Story Act</span>
                        </button>
                        <span className="text-[#F3EFE7]/25">·</span>
                        <Link
                          href={act.targetHref}
                          className="font-mono text-[0.64rem] font-bold uppercase tracking-wider text-[#F3EFE7]/75 hover:text-[#F3EFE7] hover:underline"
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

          <div className="flex items-center justify-between gap-2 border-t border-[#F4EFE6]/18 bg-[#161412] p-3">
            <span className="text-[0.66rem] font-bold uppercase tracking-[0.08em] text-[#F4EFE6]/60">
              Archive Guide
            </span>
            <button
              type="button"
              onClick={() => {
                setMinimized(true);
                startArchiveOrientationTour();
              }}
              className="inline-flex items-center gap-1 bg-[#F5B301] px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-wider text-[#0E0D0C] hover:opacity-90"
            >
              <span>Full Archive Tour</span>
              <ArrowRight weight="bold" className="h-3 w-3" />
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
