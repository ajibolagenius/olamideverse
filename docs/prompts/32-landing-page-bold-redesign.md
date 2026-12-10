# Prompt 32 — Bold Landing Page Redesign, Saturated P3 Danfo Yellow, Header/Footer, Auto-Cycling Discography, Landing Tour & Ideas 1–4

Date: 2026-12-10  
Branch: `feat/2027-studio-monograph`  
Reference Code Inspected: `main:src/app/globals.css`, `design-system/tokens.css`, `src/lib/nav.ts`, `src/components/analytics/VisitorBadge.tsx`, `src/components/chrome/SiteHeader.tsx`, `SiteFooter.tsx`, `DirectDriveTurntable.tsx`, `HomeMonograph.tsx`, `src/app/(site)/page.tsx`, `src/lib/tours.ts`, `ArchiveExpeditionWidget.tsx`

---

## 1. Goal

Restore OlamideVerse's production boldness (thick `3px` / `6px` ink rules, `shadow-paste` / `shadow-paste-sm`, and the wide-gamut Display P3 saturated Danfo yellow `var(--color-danfo)` used by the Fan Zone button) across the redesigned header, footer, landing page, turntable, countdown, and landing tour guide — while adding all four enhancements requested (`1–4`):
1. **Play signature era cuts directly from the Turntable deck** into `PlayerDock`.
2. **Verified Receipts Strip** (`16 Releases`, `491+ Cuts`, `1B+ Spotify Streams`, `12,000 OVO Wembley`).
3. **1-Click Audio playback inside Yoruba Street Lingo** connecting street coinage straight to the carrier track.
4. **Bold `"Search archive  /"` Header Trigger** with global `/` keyboard shortcut.

---

## 2. Verified Design & Color Findings

Confirmed against `main:src/app/globals.css` and `design-system/tokens.css`:
- The Fan Zone button (`.ov-btn-danfo`) uses `var(--color-danfo)` which resolves to **`#F5B301`** in sRGB and upgrades to **`color(display-p3 0.96 0.7 0.05)`** on P3 OLED displays (`@supports (color: color(display-p3 1 1 1))`).
- Production ink/paper ground tokens: `--color-ink: #181410`, `--color-paper: #f4efe6`, `--color-paper-dim: #e9e2d3`, `--shadow-paste: 6px 6px 0 #181410`, `--shadow-paste-sm: 3px 3px 0 #181410`.

---

## 3. Files Expected to Touch

- `src/app/globals.css`
- `src/components/chrome/SiteHeader.tsx`, `src/components/chrome/SiteFooter.tsx`, `src/components/analytics/VisitorBadge.tsx`
- `src/components/anatomy/DirectDriveTurntable.tsx`
- `src/components/O2ShowCountdown.tsx`
- `src/components/HomeMonograph.tsx`, `src/app/(site)/page.tsx`, `src/components/OnThisDay.tsx`
- `src/lib/tours.ts`, `src/components/tours/ArchiveExpeditionWidget.tsx`

---

## 4. Requirements

1. **Globals & Tokens**: Restore `#181410` ink, `#f4efe6` paper, `#f5b301` + `color(display-p3 0.96 0.7 0.05)` `--color-danfo`, `border-3` / `border-6`, `shadow-paste` / `shadow-paste-sm`, thick `.ov-btn` buttons, and bold Carbon/Danfo Driver.js popovers.
2. **Header & Footer**:
   - Bold `border-b-6 border-ink` header with `Olamide` + `bg-danfo border-2 border-ink` `Verse` stamp, bold `Search archive /` trigger with global `/` key handler (ignoring editable targets), preserved `data-tour` / `#nav-*` hooks, and sticky `--ov-seasonal-banner-h` docking.
   - Bold `bg-ink border-t-6 border-danfo` footer with saturated `bg-danfo` marquee ticker strip, thick-bordered `VisitorBadge` (`var(--color-danfo)` shadow), and 3-column directory.
3. **Turntable + Idea #1**: Replace hardcoded yellow fills with `var(--color-danfo)` / `bg-danfo` / `text-danfo`, use `border-3` framing, preserve flat isometric `scale(1, 0.5)` vinyl spin, and wire a `Play <Track>` button directly to `usePlayer().toggle()`.
4. **Landing Page Restructure (`/` + `O2ShowCountdown`) + Auto-Cycling + Ideas #2 & #3**:
   - Restyle `O2ShowCountdown` with bold `border-3 border-danfo` and saturated `text-danfo` counters (auto-hides past `2027-03-26T00:00:00Z`).
   - Add 4-column **Verified Receipts Strip** (`data-tour="receipts-strip"`).
   - Add smooth 3.8s auto-cycling across the **Sixteen Releases, 2011–2026** list (pauses on hover, focus, manual click, explicit pause toggle, or `prefers-reduced-motion: reduce`) so users immediately see the shelf is interactive.
   - Upgrade **Six Eras** and **Essential Cuts & Yoruba Street Lingo** with thick editorial rules and 1-click **`Hear <songTitle>`** audio buttons wired to `PlayerDock` via server-matched `carrierTrack`.
5. **Landing Page Tour Guide**:
   - Add `startLandingPageTour()` in `src/lib/tours.ts` targeting `[data-tour="brand"]`, `[data-tour="search"]`, `[data-tour="o2-countdown"]`, `[data-tour="turntable-anatomy"]`, `[data-tour="receipts-strip"]`, `[data-tour="discography-shelf"]`, `[data-tour="six-eras"]`, `[data-tour="sound-and-lingo"]`, and `#ov-player-dock`.
   - Upgrade `ArchiveExpeditionWidget.tsx` to thick `border-3 border-ink bg-danfo` dock on `bottom-4 right-4` (lifting clear of `#ov-player-dock` when open and avoiding Next.js dev badge overlap), featuring a primary `Start Landing Tour` CTA when on `/`.

---

## 5. Verification & Checks

1. `npm run check:embed-ids` -> exit `0`
2. `npx tsc --noEmit` -> exit `0`
3. `npm run lint` -> exit `0`
4. `npm run build` -> exit `0` (`187/187` static/SSG/OG routes)
5. `git diff --check` -> exit `0`

---

## 6. Execution Record

- **Automated Verification (Post-Edit)**:
  - `npm run check:embed-ids` -> exit `0`
  - `npx tsc --noEmit` -> exit `0`
  - `npm run lint` -> exit `0`
  - `git diff --check` -> exit `0`
  - `npm run build` -> exit `0` (Next.js `16.2.12` Turbopack compiled in `4.4s`, TypeScript `6.8s`, generated `187/187` static/SSG/OG routes in `4.0s`; `public/sw.js` stamped to `ac73f753fa` by `prebuild`; retried unsandboxed due to macOS sandbox worker limit on PostCSS).

