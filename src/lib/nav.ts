import type { NavLink } from "@/lib/settings";

/** A nav link with an optional one-line description (More menu). */
export type NavItem = NavLink & { desc?: string };

/** Grouped secondary destinations — More menu + mobile drawer + footer columns. */
export type NavGroup = {
  id: "archive" | "explore" | "about";
  label: string;
  links: NavItem[];
};

export const PRIMARY_NAV: NavLink[] = [
  { href: "/eras", label: "Eras" },
  { href: "/albums", label: "Discography" },
  { href: "/songs", label: "Songs" },
  { href: "/media", label: "Media" },
];

export const MORE_GROUPS: NavGroup[] = [
  {
    id: "archive",
    label: "Archive",
    links: [
      { href: "/snippets", label: "Snippets", desc: "Unreleased and teased cuts" },
      { href: "/slang", label: "Street Lingo", desc: "The words, decoded" },
      { href: "/saved", label: "Saved", desc: "What you bookmarked" },
    ],
  },
  {
    id: "explore",
    label: "Explore",
    links: [
      { href: "/influence", label: "Influence", desc: "Who he shaped, who shaped him" },
      { href: "/impact", label: "Impact", desc: "The map, Bariga outward" },
    ],
  },
  {
    id: "about",
    label: "About",
    links: [
      { href: "/biography", label: "Biography", desc: "The life, chapter by chapter" },
      { href: "/about", label: "About", desc: "Who built this and how" },
      { href: "/changelog", label: "What’s new", desc: "Recent additions" },
      { href: "/legal", label: "Legal", desc: "Disclaimer and takedowns" },
    ],
  },
];

export const FANZONE_LINK: NavLink = { href: "/fanzone", label: "Fan Zone" };

/** Flat secondary links (for active-state checks against “More”). */
export function flattenMoreLinks(groups: NavGroup[] = MORE_GROUPS): NavLink[] {
  return groups.flatMap((g) => g.links);
}

export function isLinkActive(pathname: string, href: string): boolean {
  const path = href.split("#")[0];
  if (!path || path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function isMoreActive(pathname: string, groups: NavGroup[] = MORE_GROUPS): boolean {
  return flattenMoreLinks(groups).some((l) => isLinkActive(pathname, l.href));
}

/** Footer extras that sit under About (credits / takedown). */
export const FOOTER_META_EXTRAS: NavLink[] = [
  { href: "/about", label: "Source credits" },
  { href: "/legal#takedown", label: "Takedown" },
];

export type FooterColumns = {
  archive: NavLink[];
  explore: NavLink[];
  about: NavLink[];
};

export function buildFooterColumns(options: {
  showFanZone: boolean;
}): FooterColumns {
  const archive = [...PRIMARY_NAV, ...MORE_GROUPS.find((g) => g.id === "archive")!.links];
  const explore = [...MORE_GROUPS.find((g) => g.id === "explore")!.links];
  const about = [
    ...MORE_GROUPS.find((g) => g.id === "about")!.links,
    ...FOOTER_META_EXTRAS.filter(
      (l) => !MORE_GROUPS.find((g) => g.id === "about")!.links.some((m) => m.href === l.href),
    ),
  ];
  if (options.showFanZone) {
    explore.push(FANZONE_LINK);
  }
  return { archive, explore, about };
}
