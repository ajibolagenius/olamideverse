# 28 — Authentic Lagos Seasonal Banner & 2027 Record Monograph Prototype (`/lab/vision-2027`)

Date: 10 December 2026

Requested work: Rework both the time-bound Christmas/New Year banner and the
`/lab/vision-2027` landing prototype to eliminate generic AI-template visuals and
rebuild it into five sharp acts, and verify it builds cleanly.
Status: approved and implemented locally (10 December 2026).

## Goal and scope

1. **Authentic Lagos Holiday Banner** (`src/lib/seasonal.ts`,
   `src/components/chrome/SeasonalBanner.tsx`):
   - Replace generic greeting-card copy and `<Sparkle>` icons with Lagos-rooted
     Yoruba cultural dispatch phrasing (`ỌDÚN · LAGOS`, `CROSSOVER`,
     `ỌDÚN TUNTUN` with full diacritics: `Ẹ kú ọdún`, `Ẹ kú ìparí ọdún`,
     `Ẹ kú ọdún tuntun`).
   - Use a deep espresso-crimson bar (`#1E1311`) topped with a crisp 3px 45°
     Lagos Danfo/wristband stripe (`#F5B301` / `#C8451B`), sharp-cornered
     dateline tag, compact mobile `shortMessage`, and sticky `top-0 z-[45]`
     docking synced to `SiteHeader` via `--ov-seasonal-banner-h`.
   - Keep time-bound window exact: active December 1 – January 7 inclusive;
     auto-hides January 8 – November 30.
2. **Prototype 08 Rework — 2027 Record Sleeve & Broadcast Monograph (`/lab/vision-2027`)**:
   - Strip out all generic glassmorphism (`rounded-3xl`, `backdrop-blur`,
     `bg-clip-text` gradients, pulsing dots, radial blobs, bento grids).
   - Rebuild `src/components/lab/Vision2027Landing.tsx` +
     `src/app/lab/vision-2027/page.tsx` into five razor-sharp editorial acts
     alternating Carbon (`#0E0D0C`) and Gallery Stone (`#F3EFE7`) with `1px`
     architectural rules:
     1. Pull-Out Vinyl Sleeve Hero with peeking 12" vinyl disc animated via GSAP
        and interactive 6-era year rail.
     2. Interactive 16-Record Gatefold Spine Shelf (`OV-01`–`OV-16`) that opens
        horizontally on desktop and inline on mobile.
     3. ScrollTrigger-synced 6-Era Monograph (sticky left chapter folio synced
        to scrolling editorial plates).
     4. Sound & Living Yoruba Broadsheet (numbered 2026 catalogue ledger +
        Swiss-foundry interactive Yoruba Type Specimen cycling real slang terms).
     5. Architectural `5,003 KM` Bariga → The O2 2027 Horizon Finale (`25 · 03 · 2027`).
   - Update `PROTOTYPE 08` metadata in `src/app/lab/page.tsx`.

## Skills and code inspected

- `AGENTS.md` — approval gate, Yoruba diacritics rule, embeds-only posture,
  mandatory disclaimer, and required checks.
- `src/lib/seasonal.ts` and `src/components/chrome/SeasonalBanner.tsx`.
- `src/components/chrome/SiteHeader.tsx` (`--ov-seasonal-banner-h` sticky
  docking).
- `src/components/lab/Vision2027Landing.tsx`,
  `src/app/lab/vision-2027/page.tsx`, and `src/app/lab/page.tsx`.
- `src/lib/content.ts` and `src/lib/photos.ts`.

## Decisions and assumptions

- Preserve `isHolidayBannerActive()` exact Dec 1 – Jan 7 schedule, `useSyncExternalStore`
  client evaluation, `ResizeObserver` height sync, and `sessionStorage` dismissal.
- Keep zero new npm dependencies (existing `gsap` + `ScrollTrigger`, `next/image`,
  `@phosphor-icons/react`, Tailwind CSS v4).
- All interactive controls remain native `<button type="button">` or `<Link>`
  elements (`eslint-plugin-jsx-a11y` clean) and honor `prefers-reduced-motion`.

## Files expected to touch

- `docs/prompts/28-authentic-holiday-banner-and-2027-monograph.md` (this prompt)
- `src/lib/seasonal.ts`
- `src/components/chrome/SeasonalBanner.tsx`
- `src/app/lab/vision-2027/page.tsx`
- `src/components/lab/Vision2027Landing.tsx`
- `src/app/lab/page.tsx`

## Acceptance criteria

- `SeasonalBanner` renders the Lagos/Yoruba dispatch ribbon with clean mobile
  wrapping, sticky docking above `SiteHeader`, and accurate Dec 1 – Jan 7
  auto-hide logic.
- `/lab/vision-2027` renders all 5 monograph acts cleanly across desktop and
  390px mobile with real album covers, interactive pull-out vinyl disc,
  16-spine gatefold shelf, ScrollTrigger era tracking, and Yoruba type
  specimen.
- Date assertions, `npx tsc --noEmit`, `npm run lint`, and `npm run build`
  all pass cleanly.

## Checks to run

- Node date-boundary + copy check on `src/lib/seasonal.ts`
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`
- `git diff --check` and `git status --short`

## Exact manual test steps

1. Run `npm run dev` and inspect the sticky seasonal banner at desktop and
   `390px` mobile widths on `/` — confirm the `ỌDÚN · LAGOS` tag, Yoruba
   greeting, 3px diagonal stripe, sticky docking above `SiteHeader`, and `×`
   dismissal.
2. Open `/lab` and launch **PROTOTYPE 08** (`/lab/vision-2027`).
3. Click through `'10`–`'26` in the Pull-Out Vinyl Hero and watch the 12" vinyl
   disc + jacket update.
4. Click multiple spines (`OV-01`..`OV-16`) in the Gatefold Spine Shelf on
   desktop and mobile.
5. Scroll through the 6-Era Monograph and watch the sticky left chapter folio
   sync with each chapter plate.
6. Cycle through terms in the Yoruba Type Specimen (`Prev` / `Next`) and inspect
   the `5,003 KM` Bariga → The O2 finale.

## Execution record

- User approved the prompt via the Yes/No panel on 10 December 2026.
- Reworked the sticky global holiday banner:
  - `src/lib/seasonal.ts`: replaced generic text with Yoruba/Lagos dispatch copy (`ỌDÚN · LAGOS`, `CROSSOVER`, `ỌDÚN TUNTUN`; `Ẹ kú ọdún`, `Ẹ kú ìparí ọdún`, `Ẹ kú ọdún tuntun`) while preserving the Dec 1 – Jan 7 inclusive schedule.
  - `src/components/chrome/SeasonalBanner.tsx`: removed `<Sparkle>` icons, introduced warm espresso `#1E1311` ground with a 3px 45° Lagos Danfo/wristband top stripe (`#F5B301` / `#C8451B`), sharp-cornered dateline tag, mobile-concise `shortMessage`, and sticky `top-0 z-[45]` docking synced to `SiteHeader` via `--ov-seasonal-banner-h`.
- Rebuilt Prototype 08 (`/lab/vision-2027`) as **2027 Record Sleeve & Broadcast Monograph**:
  - `src/app/lab/vision-2027/page.tsx`: passes chronological pressings `OV-01`–`OV-16`, 6 era summaries with first-milestone copy, 6 newest non-album songs, and 8 Yoruba slang terms.
  - `src/components/lab/Vision2027Landing.tsx`: replaced generic glass/gradient/bento layout with Pull-Out Vinyl Sleeve Hero (GSAP sliding 12" disc + 6-era year rail), 16-Record Gatefold Spine Shelf (`OV-01`–`OV-16`), ScrollTrigger-synced 6-Era Monograph, Sound & Living Yoruba Broadsheet (numbered ledger + interactive Yoruba Type Specimen), and `5,003 KM` Bariga → The O2 `25 · 03 · 2027` finale.
  - `src/app/lab/page.tsx`: updated `PROTOTYPE 08` title, description, and tags.
- Checks run after edits:
  - Seasonal Lagos banner assertions (`src/lib/seasonal.ts`): 13/13 passed.
  - `npx tsc --noEmit`: passed with 0 errors.
  - `npm run lint`: passed with 0 errors, 0 warnings.
  - `npm run build`: passed (`186/186` static pages generated; sandboxed Turbopack hit a subprocess panic on `leaflet.css`, and unsandboxed `npm run build` succeeded cleanly). `prebuild` stamped `public/sw.js` version to `522db0a249`.
  - `git diff --check`: clean.

