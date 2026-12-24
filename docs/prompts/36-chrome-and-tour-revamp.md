# Prompt 36 — Header, footer and page tour: modern, clean, direct

Date: 2026-12-24
Branch: `feat/studio-2027-home`

## 1. Goal
Make the site chrome lighter and quicker to use. Keep the paste-up identity (paper/ink, Danfo, Anton display, mono labels); cut weight, noise and steps. No design reference was provided, so this file is the proposed direction. Approve or adjust it before any code is written.

## 2. Skills
`emil-design-eng` (restraint, press states, motion budget), `tailwindcss`, `accessibility-audit` + `docs/ACCESSIBILITY.md` (landmarks, focus traps, 44px targets), `gsap-web` only if CSS can't do it.

## 3. Code inspected
- `src/app/(site)/layout.tsx`: renders `DisclaimerStrip` → `SiteHeader` → page → `ArchiveExpeditionWidget` + `ContextualHints` → `SiteFooter`.
- `src/components/chrome/SiteHeader.tsx` (668 lines): sticky, 6px border, primary nav + More mega-menu + Fan Zone dropdown + search trigger, mobile bottom-sheet drawer with drag-to-close.
- `SeasonalBanner.tsx`, `DisclaimerStrip.tsx`, `Ticker.tsx`, `SiteFooter.tsx` (wordmark, 3 link columns, ticker, credit, `VisitorBadge`).
- `src/lib/nav.ts` (`PRIMARY_NAV`, `MORE_GROUPS`, footer columns).
- `src/components/tours/ArchiveExpeditionWidget.tsx` (395 lines: launcher, panel with Mini/Full toggle, progress bar, 6 story acts with manual checkboxes, resume row), `ContextualHints.tsx`, `src/lib/tours.ts` (driver.js tours keyed on `data-tour` selectors) and the `.ov-driver-popover` styles in `globals.css`.

Today on a phone, the seasonal banner + disclaimer + header take about 170px before any content.

## 4. Proposal

### Header
- **One slim bar.** The seasonal message and the disclaimer merge into a single 28px line above the header. The left side carries the seasonal text, or nothing out of season. The right side always says "Fan archive · Not affiliated with Olamide or YBNL Nation", so the legal line stays on every page. The ✕ closes the seasonal half only.
- **Header 64px desktop / 56px phone.** The bottom border is 2px instead of 6px. It tightens slightly on scroll, as it does now.
- **Nav, desktop:** `Eras · Discography · Songs · Media · More ▾`. Songs is promoted, since it's the most-used archive page. The active link gets a 3px Danfo underline. Fan Zone becomes a quiet text link with a small Danfo dot (only when its flag is on) instead of a full yellow button. Search is a field-style button reading "Search the archive" with a `/` key hint.
- **More menu:** a plain three-column panel (Archive / Explore / About) with one-line descriptions under each link. No icons wall.
- **Phone:** wordmark · search icon · menu icon. The header hides on scroll down and returns on scroll up, which frees space for the stacked cards; it's always shown when at the top, while focused, or while the drawer is open.
- **Phone drawer:** keep the bottom sheet and drag-to-close. Search goes first, then large 48px rows grouped by section, with Fan Zone and Install at the bottom.

### Footer
- **The ticker goes.** It's constant motion with repeated text. One static Danfo rule replaces it.
- **Top row:** the wordmark (smaller) and a one-line blurb on the left; "Back to top ↑" and "Install app" (shown only when installable) on the right.
- **Links:** one compact grid of the same three groups. 4 columns on desktop, 2 on phones. Text links only, no icons.
- **Bottom bar:** the disclaimer, the credit, and the visitor count as a small mono line, not a badge.
- **Height:** roughly half of today's on phones.

### Page tour
- **Launcher:** stays the bottom-left icon that expands on hover/focus, as now.
- **Panel:** a small sheet (about 18rem) with two choices only:
  1. **Quick tour**, "6 stops · about a minute". Starts the page tour.
  2. **Story acts**: a collapsed list of the 6 acts, each marked done automatically when finished. The manual checkboxes go, and so does the Mini/Full toggle. Progress shows as a "2 / 6" chip, and "Resume step 3" appears only when an act is paused.
- **Tour steps (driver.js restyle):** a clean card with a mono "3 / 6" counter, the title, one or two short lines, and Back / Next (44px) with Esc to quit. On phones the popover docks to the bottom as a sheet, so it never covers the highlighted element.
- **First visit:** instead of opening the panel, one small dismissible tip near the launcher ("New here? Take the 1-minute tour"), shown once.
- **Step copy:** rewritten shorter and direct. All `data-tour` selectors are kept, so no step breaks.
- **ContextualHints:** checked for overlap with the new launcher and moved if needed.

## 5. Files
`SiteHeader.tsx`, `SeasonalBanner.tsx`, `DisclaimerStrip.tsx` (merged line), `SiteFooter.tsx`, `src/lib/nav.ts` (labels, descriptions, Songs promoted), `ArchiveExpeditionWidget.tsx`, `src/lib/tours.ts` (step copy only), the `.ov-driver-popover` CSS in `globals.css`, and `ContextualHints.tsx` (position only). `Ticker.tsx` stays in the repo but is no longer used by the footer.

## 6. Constraints
- The disclaimer is still on every page.
- No new deps; driver.js stays.
- Motion is limited to the header hide/show, menu and sheet open, and the toast. All are CSS, and none run under reduced motion.
- At least 44px tap targets.
- Focus traps in the drawer and More menu; Esc closes them.
- The admin console's and the lab's own chrome are untouched.

## 7. Security
Presentational only. The Fan Zone link stays gated on `flags.fanzone`.

## 8. Acceptance
- Chrome height on a phone at the top of a page is ≤ 90px (from about 170px).
- Every page shows the disclaimer.
- The header hides on scroll down and shows on scroll up (phone).
- The footer has no ticker, and every current link is still reachable.
- The tour panel offers Quick tour + Story acts; acts complete automatically; driver steps dock bottom on phones.
- tsc, lint and build pass.

## 9. Manual test
1. 390px: check the chrome height, scroll down and up, open the drawer, tab through it and close it with Esc.
2. 1440px: hover More, check the active underline, press `/` to open search.
3. Footer: every link is present; Back to top works.
4. Tour: tap the launcher, run the Quick tour on `/` and on `/songs`, check the step counter and the bottom-docked steps on a phone, then open a story act, pause it, and resume.
5. Turn on reduced motion: the header doesn't animate.
