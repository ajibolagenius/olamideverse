/**
 * Time-bound countdown utilities for Olamide's headline concert at
 * The O2 Arena, London on 25 March 2027 (announced after his sold-out
 * Wembley Arena date in content/eras/legacy.mdx and content/impact/places.json).
 *
 * Automatically hides once midnight UTC passes following the show date
 * (`2027-03-26T00:00:00Z`) so the banner never stays stale past the event.
 */

export const O2_SHOW_TITLE = "Olamide Live at The O2 Arena";
export const O2_SHOW_VENUE = "London, UK";
export const O2_SHOW_DATE_LABEL = "25 March 2027";
export const O2_SHOW_TARGET_MS = Date.UTC(2027, 2, 25, 19, 0, 0);
export const O2_SHOW_EXPIRES_MS = Date.UTC(2027, 2, 26, 0, 0, 0);

export interface CountdownParts {
  active: boolean;
  liveNow: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function isShowCountdownActive(nowMs: number = Date.now()): boolean {
  return nowMs < O2_SHOW_EXPIRES_MS;
}

export function getCountdownParts(nowMs: number = Date.now()): CountdownParts {
  if (!isShowCountdownActive(nowMs)) {
    return {
      active: false,
      liveNow: false,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const diff = O2_SHOW_TARGET_MS - nowMs;
  if (diff <= 0) {
    return {
      active: true,
      liveNow: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    active: true,
    liveNow: false,
    days,
    hours,
    minutes,
    seconds,
  };
}
