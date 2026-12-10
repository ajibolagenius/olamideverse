/**
 * Time-bound holiday greeting banner rules.
 * Active from December 1 through January 7 inclusive; automatically hides on
 * January 8 through November 30.
 */

export function isHolidayBannerActive(date: Date = new Date()): boolean {
  const month = date.getMonth(); // 0 = Jan, 11 = Dec
  const day = date.getDate();
  if (month === 11) return true;
  if (month === 0 && day <= 7) return true;
  return false;
}

export function getHolidayBannerCopy(date: Date = new Date()): {
  tag: string;
  message: string;
  shortMessage: string;
} {
  const month = date.getMonth();
  const day = date.getDate();
  const year = date.getFullYear();

  if (month === 11 && day <= 25) {
    return {
      tag: "ỌDÚN · LAGOS",
      message: `Ẹ kú ọdún, Lagos — Merry Christmas from OlamideVerse. Loud speakers, warm company, and ${year + 1} loading.`,
      shortMessage: "Ẹ kú ọdún — Merry Christmas from OlamideVerse.",
    };
  }

  if (month === 11) {
    return {
      tag: "CROSSOVER",
      message: `From Bariga to everywhere — ẹ kú ìparí ọdún. See you on the other side of ${year + 1}.`,
      shortMessage: `Ẹ kú ìparí ọdún — see you in ${year + 1}.`,
    };
  }

  return {
    tag: "ỌDÚN TUNTUN",
    message: `Ẹ kú ọdún tuntun, ${year} — fresh chapters, loud speakers, and the road to The O2.`,
    shortMessage: `Ẹ kú ọdún tuntun — Happy ${year} from OlamideVerse.`,
  };
}
