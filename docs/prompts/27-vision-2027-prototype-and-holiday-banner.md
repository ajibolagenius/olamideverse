# 27 — 2027 Vision Landing Prototype (`/lab/vision-2027`) & Time-Bound Holiday Banner

Date: 10 December 2026

Requested work:
1. Build a sleek, creative, motion-backed 2027 landing page concept in `/lab`
   (`PROTOTYPE 08`: `/lab/vision-2027`), exploring beyond the current Phase 0
   paper/paste-up visual rules.
2. Add a time-bound Christmas & New Year greeting banner at the top of the
   header across all screens/pages that automatically hides after January 7th.

Status: approved and implemented locally (10 December 2026).

## Goal and scope

1. **Global Time-Bound Christmas & New Year Banner**:
   - Create `src/lib/seasonal.ts` (`isHolidayBannerActive`,
     `getHolidayBannerCopy`) active December 1 through January 7 inclusive,
     hidden January 8 through November 30.
   - Create `src/components/chrome/SeasonalBanner.tsx` using
     `useSyncExternalStore` so statically built pages evaluate the current date
     and optional session dismissal cleanly on the client without hydration
     mismatches or needing a rebuild on January 8.
   - Mount `<SeasonalBanner />` in `src/app/layout.tsx` so it appears at the
     very top above `DisclaimerStrip` and headers across `(site)`, `/lab`,
     `/admin`, and error/not-found routes, while keeping `DisclaimerStrip` intact.
2. **Prototype 08 — OlamideVerse 2027 Vision Landing (`/lab/vision-2027`)**:
   - Create `src/components/lab/Vision2027Landing.tsx` and
     `src/app/lab/vision-2027/page.tsx` using an Obsidian Gold Kinetic Studio
     aesthetic (obsidian `#09090B` canvas, glass panels, luminous gold &
     indigo accents, pointer-reactive spotlight aura, GSAP + ScrollTrigger
     choreography, live countdown to The O2 Arena headline on 25 March 2027,
     interactive 6-era spotlight stage, filterable 16-album vault, and 12-col
     glass bento matrix fed by live `content/` data).
   - Register `PROTOTYPE 08` in `src/app/lab/page.tsx`.

## Skills and code inspected

- `AGENTS.md` — approval gate, embeds-only rule, mandatory disclaimer on every
  page, and required checks.
- `src/app/layout.tsx` and `src/app/(site)/layout.tsx` — root shell vs `(site)`
  shell and placement above `DisclaimerStrip` / `SiteHeader`.
- `src/components/chrome/DisclaimerStrip.tsx` — existing top strip preserved
  unchanged below the seasonal banner.
- `src/lib/content.ts` (`getEras`, `getAlbums`, `getSongs`,
  `getInfluenceGraph`, `getSlang`) and `src/lib/photos.ts` (`ALBUM_COVERS`).
- `src/lib/motion.ts` — existing GSAP + `ScrollTrigger` + `gsap.matchMedia()`.
- `src/app/lab/page.tsx` — Lab showcase gallery.

## Decisions and assumptions

1. **Banner window**: Active Dec 1 – Jan 7 inclusive (`month === 11 || (month === 0 && day <= 7)`), hiding automatically from Jan 8 onward (`isHolidayBannerActive` evaluates client-side via `useSyncExternalStore`, avoiding static-cache staleness and React 19 `setState`-in-effect lint errors).
2. **Banner copy**: Shifts automatically from Christmas + upcoming New Year (Dec 1–25), to Holiday + New Year in advance (Dec 26–31), to Happy New Year (Jan 1–7).
3. **Zero new npm dependencies**: Prototype 08 uses installed `gsap` (`^3.15.0`) + `ScrollTrigger`, `next/image` (`ALBUM_COVERS`), `@phosphor-icons/react`, and Tailwind CSS v4.
4. **Strict accessibility & reduced motion**: Native `<button type="button">` / `<Link>` controls, `next/image` for all covers, WCAG AA contrast on both the evergreen seasonal banner (`bg-palm text-paper`) and obsidian 2027 prototype, and `gsap.matchMedia()` static fallbacks under `prefers-reduced-motion: reduce`.

## Files expected to touch

- `docs/prompts/27-vision-2027-prototype-and-holiday-banner.md` (this prompt)
- `src/lib/seasonal.ts`
- `src/components/chrome/SeasonalBanner.tsx`
- `src/app/layout.tsx`
- `src/components/lab/Vision2027Landing.tsx`
- `src/app/lab/vision-2027/page.tsx`
- `src/app/lab/page.tsx`

## Acceptance criteria

- `SeasonalBanner` renders at the top of every page (home, albums, songs,
  eras, `/lab`, `/admin`) during Dec 1 – Jan 7, stays dismissible per tab
  session, keeps `DisclaimerStrip` visible below it, and returns `false` on
  Jan 8 – Nov 30.
- `/lab` showcases `PROTOTYPE 08` linking to `/lab/vision-2027`.
- `/lab/vision-2027` renders the sleek motion-backed 2027 obsidian landing
  concept with live O2 2027 countdown, interactive 6-era spotlight, filterable
  16-album grid with real cover art, and 4-card glass bento matrix.
- Date boundary test script, `npx tsc --noEmit`, `npm run lint`, and
  `npm run build` all pass with zero errors.

## Checks to run

- Node date-boundary verification for `src/lib/seasonal.ts` (`2026-11-30` .. `2027-06-15`)
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`
- `git diff --check` and `git status --short`

## Exact manual test steps

1. Run `npm run dev` and open `/`, `/albums`, `/songs`, and `/lab` — verify the
   Christmas & New Year banner appears at the top above the disclaimer strip
   across every route and can be dismissed via the close button (`×`).
2. Verify in browser devtools or date test that dates after January 7th (e.g.,
   January 8) hide the banner automatically.
3. Open `/lab` and launch `PROTOTYPE 08` (`/lab/vision-2027`).
4. Inspect the obsidian 2027 hero, pointer spotlight aura, live 25 March 2027
   The O2 countdown, dual marquee ribbon, interactive 6-era spotlight switcher,
   period-filtered 16-album showcase, and 4-panel bento matrix.
5. Check responsiveness at `390px` mobile width and with
   `prefers-reduced-motion: reduce`.

## Execution record

- User approved the prompt via the Yes/No panel on 10 December 2026.
- Added the global time-bound Christmas & New Year greeting banner:
  - `src/lib/seasonal.ts`: `isHolidayBannerActive()` (active Dec 1 – Jan 7 inclusive, hidden Jan 8 – Nov 30) and `getHolidayBannerCopy()`.
  - `src/components/chrome/SeasonalBanner.tsx`: client banner using `useSyncExternalStore` + `sessionStorage` dismissal (`ov:holiday-banner-dismissed`), mounted at the top of `src/app/layout.tsx` above `DisclaimerStrip` and headers across all routes.
- Built Prototype 08 (`/lab/vision-2027`):
  - `src/components/lab/Vision2027Landing.tsx`: obsidian gold kinetic landing concept with pointer-reactive hero spotlight, GSAP + `ScrollTrigger` entrances, live 25 March 2027 O2 Arena countdown, dual marquee ribbon, interactive 6-era spotlight stage, period-filtered 16-album grid using `next/image`, and 12-column glass bento matrix.
  - `src/app/lab/vision-2027/page.tsx`: Server route passing real `getEras()`, `getAlbums()`, `getSongs()`, `getInfluenceGraph()`, and `getSlang()` data.
  - `src/app/lab/page.tsx`: Registered `PROTOTYPE 08` in the Lab showcase gallery.
- Checks run after edits:
  - Date boundary test (`src/lib/seasonal.ts`): 12/12 assertions passed (`Nov 30` false, `Dec 1`–`Jan 7` true, `Jan 8` false, `Jun 15` false).
  - `npx tsc --noEmit`: passed with 0 errors.
  - `npm run lint`: passed with 0 errors, 0 warnings.
  - `npm run build`: passed (`186/186` static pages generated, including `/lab` and `/lab/vision-2027`; sandboxed Turbopack hit a subprocess panic on `leaflet.css`, and unsandboxed `npm run build` succeeded cleanly). `prebuild` stamped `public/sw.js` version to `064a9f1eef`.
  - `git diff --check`: clean.
- Follow-up refinement (mobile responsiveness + sticky scroll behavior):
  - `src/lib/seasonal.ts`: added concise `shortMessage` variants for `< sm` viewports.
  - `src/components/chrome/SeasonalBanner.tsx`: made banner `sticky top-0 z-[45]`, switched to a responsive inline flex row with compact badge + `shortMessage` on mobile, and synced `--ov-seasonal-banner-h` via `ResizeObserver`.
  - `src/components/chrome/SiteHeader.tsx`: updated sticky header offset to `top-[var(--ov-seasonal-banner-h,0px)]` so it docks beneath the sticky banner when visible and snaps to `top-0` when dismissed or after Jan 7.
  - Re-ran `npx tsc --noEmit`, `npm run lint`, and `git diff --check` -> all passed with 0 errors and 0 warnings.

