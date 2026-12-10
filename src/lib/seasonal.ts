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
  badge: string;
  message: string;
  shortMessage: string;
} {
  const month = date.getMonth();
  const day = date.getDate();
  const year = date.getFullYear();

  if (month === 11 && day <= 25) {
    return {
      badge: "Season's Greetings",
      message: `Merry Christmas & a Prosperous ${year + 1} from OlamideVerse — wishing every fan joy, peace, and a legendary year ahead.`,
      shortMessage: `Merry Christmas & a Prosperous ${year + 1} from OlamideVerse!`,
    };
  }

  if (month === 11) {
    return {
      badge: "Happy Holidays",
      message: `Season's Greetings & Happy New Year ${year + 1} in advance — wishing the OlamideVerse family peace, great music, and a massive year ahead.`,
      shortMessage: `Happy Holidays & a Prosperous ${year + 1} from OlamideVerse!`,
    };
  }

  return {
    badge: `Happy ${year}`,
    message: `Happy New Year ${year} from OlamideVerse — wishing every Bariga faithful and music lover blessings, joy, and a legendary year ahead.`,
    shortMessage: `Happy New Year ${year} from OlamideVerse!`,
  };
}
