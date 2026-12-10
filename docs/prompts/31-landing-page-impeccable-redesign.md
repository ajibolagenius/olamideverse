# Prompt 31 — Impeccable Landing Page Restructure, Isometric Turntable Fix, Pure Danfo Palette & Time-Bound O2 Countdown

Date: 2026-12-10  
Branch: `feat/2027-studio-monograph`  
Reference Skills: `/impeccable` (`craft-floor.md`, `distill.md`, `clarify.md`), `AGENTS.md`

---

## 1. Goal

Refine and restructure the OlamideVerse landing page (`/`) and global palette chrome using the `/impeccable` design craft principles before moving page-by-page across the rest of the site:
1. **Remove all AI-slop copy, eyebrow labels, decorative numbers, dot grids, and boilerplate blocks**.
2. **Remove the Oxide (`#D9381E`) spot-accent switcher completely**, restoring pure **Danfo Yellow (`#F5B301`)** as the archive's sole signature highlight alongside Carbon (`#0E0D0C`) and Paper (`#F4EFE6`).
3. **Fix the Direct-Drive Turntable isometric vinyl rotation bug** where rotating an `<ellipse>` directly caused the vinyl disc to flip vertically relative to the isometric platter plinth.
4. **Restructure the landing page (`/`)** down to 4 clear, uncrowded, purposeful sections (Hero + O2 Countdown + Turntable, 16-Release Discography Showcase, Six Eras Chronology, Essential Cuts & Yoruba Street Lingo + On This Day).
5. **Add a visible, time-bound countdown timer** for Olamide's O2 Arena London headline show on **25 March 2027** that automatically hides after the event date passes.

---

## 2. Skills & Code Inspected

- `/Users/ajibolagenius/.agents/skills/impeccable/SKILL.md` (`craft-floor.md`, `distill.md`, `clarify.md`)
- `content/eras/legacy.mdx` & `content/impact/places.json` (confirmed headline show date: **25 March 2027** at **The O2 Arena, London**)
- `src/app/globals.css`, `src/components/MotionRoot.tsx`, `src/components/chrome/SiteHeader.tsx`, `src/components/chrome/SiteFooter.tsx`, `src/components/chrome/SeasonalBanner.tsx`, `src/components/player/PlayerDock.tsx`, `src/components/tours/ArchiveExpeditionWidget.tsx`
- `src/components/anatomy/DirectDriveTurntable.tsx`, `src/components/HomeMonograph.tsx`, `src/app/(site)/page.tsx`, `src/components/OnThisDay.tsx`

---

## 3. Architectural Decisions & Technical Fixes

### A. Pure Danfo Yellow (`#F5B301`) Palette Cleanup
- Remove `src/components/ui/SpotAccentToggle.tsx` and `src/lib/spot-accent.ts`.
- Remove `[data-spot="oxide"]` and `oxide` spot references from `src/app/globals.css`, `src/components/MotionRoot.tsx`, `src/components/chrome/SiteHeader.tsx`, and `src/components/chrome/SeasonalBanner.tsx`.
- Keep `--color-danfo: #f5b301`, `--color-paper: #f4efe6`, `--color-ink: #0e0d0c`, and WCAG-safe `--color-spot-on-light: #8a6400` on light paper/white grounds.

### B. Isometric Vinyl Disc Rotation Fix (`DirectDriveTurntable.tsx`)
- Root cause of the vertical-flipping disc in the previous SVG: GSAP rotated an `<ellipse rx="96" ry="48">` directly in screen coordinates instead of rotating a true circle inside an isometric plane projection.
- **Fix**: Wrap the circular vinyl geometry inside a parent isometric projection transform `<g transform="translate(205, 158) scale(1, 0.5)">`, and apply GSAP rotation strictly to the inner circular group `<g ref={vinylRef}>` with `svgOrigin: "0 0"` / `transformOrigin: "0px 0px"`. This keeps the spinning grooves, center Danfo label, and specular sheen locked flat onto the 2:1 platter surface at every rotation angle (`0deg–360deg`).
- Clean the stage framing per `craft-floor.md`: remove dot-grid texture, remove fake `"OV-1200MK7"` serial marketing badges, remove `"01 PLATTER STROBE"` numbered slop pills, and keep honest, minimal transport controls (`Pause/Play`, `Lift platter`, `Pitch`, `Era cue`).

### C. Time-Bound O2 Show Countdown (`src/lib/show-countdown.ts`, `src/components/O2ShowCountdown.tsx`)
- Target showtime: `Date.UTC(2027, 2, 25, 19, 0, 0)` (**25 March 2027, 19:00 UTC**, The O2 Arena, London).
- Auto-expiration: `Date.UTC(2027, 2, 26, 0, 0, 0)` — once past midnight UTC following the show date, `isShowCountdownActive()` returns `false` and `O2ShowCountdown` renders `null`.
- Live tick via `useSyncExternalStore` + 1-second interval (no hydration mismatch, zero synchronous `setState` in `useEffect`).

### D. Landing Page Restructuring (`src/app/(site)/page.tsx`, `src/components/HomeMonograph.tsx`)
Per `/impeccable` `distill.md` + `craft-floor.md`:
- Remove all eyebrows/kickers (`ISSUE 09 · STUDIO MONOGRAPH`, `A FAN-MADE LIVING ARCHIVE · EMBEDS ONLY`, `ACT I`–`ACT V`) and decorative numbers above headings.
- Remove top marquee ticker, redundant `Dynasty Pressings` 4-card grid, redundant `Archive Corridors` 3-card grid, and redundant `5,003 KM` static block.
- Distill `/` into 4 clean, purposeful bands:
  1. **Hero + O2 Countdown + Direct-Drive Turntable** (`#0E0D0C`)
  2. **Sixteen Releases, 2011–2026** (Asymmetric Discography Spine Index + Large Album Sleeve Preview, `#F4EFE6`)
  3. **Six Eras** (Full-width typographic chronology list, `#0E0D0C`)
  4. **Listen, Street Lingo & On This Day** (Essential Cuts deck + Yoruba diacritic terms + optional anniversary, `#F4EFE6`)

---

## 4. Files Expected to Touch / Delete

- **Delete**: `src/components/ui/SpotAccentToggle.tsx`, `src/lib/spot-accent.ts`
- **Create**: `src/lib/show-countdown.ts`, `src/components/O2ShowCountdown.tsx`
- **Update**:
  - `src/app/globals.css`, `src/components/MotionRoot.tsx`
  - `src/components/chrome/SiteHeader.tsx`, `src/components/chrome/SeasonalBanner.tsx`, `src/components/chrome/SiteFooter.tsx`, `src/components/player/PlayerDock.tsx`, `src/components/tours/ArchiveExpeditionWidget.tsx`
  - `src/components/anatomy/DirectDriveTurntable.tsx`
  - `src/components/HomeMonograph.tsx`, `src/app/(site)/page.tsx`, `src/components/OnThisDay.tsx`

---

## 5. Acceptance Criteria & Checks

1. Zero AI-slop eyebrows/kickers/section numbers on `/` and clean plain-English archive copy in global chrome.
2. Zero Oxide switcher or Oxide accent overrides anywhere in global tokens, header, seasonal banner, player dock, or turntable.
3. Turntable vinyl disc spins flat on the isometric `scale(1, 0.5)` platter without flipping vertically at any frame; reduced-motion keeps a clean static disc.
4. O2 Arena countdown displays live Days/Hours/Min/Sec cleanly on Carbon + Danfo Yellow and hides automatically after `2027-03-26T00:00:00Z`.
5. Automated verification: `npm run check:embed-ids`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check` all exit `0`.

---

## 6. Execution Record

- **Checks (Verified Post-Edit)**:
  - `npm run check:embed-ids` -> exit `0`
  - `npx tsc --noEmit` -> exit `0`
  - `npm run lint` -> exit `0`
  - `git diff --check` -> exit `0`
  - `npm run build` -> exit `0` (Next.js `16.2.12` Turbopack compiled in `4.4s`, TypeScript `7.5s`, generated `187/187` static/SSG/OG routes in `5.4s`; retried unsandboxed due to macOS sandbox worker process limit on PostCSS).

