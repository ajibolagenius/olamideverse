# 29 — Prototype 09: 2027 Studio Monograph & Anatomy (`/lab/studio-2027`)

Date: 10 December 2026

Requested work: "Let's create prototype 9 from the combo of 8 and 7"
Status: approved and implemented locally (10 December 2026).

## Goal and scope

Create **Prototype 09 (`/lab/studio-2027`)**, combining Prototype 07's truth-first
isometric hardware models, Danfo/Oxide spot-accent switcher, stepped era arc,
and orthogonal `content/influence/graph.json` dynasty schematic with Prototype
08's 2027 Carbon (`#0E0D0C`) / Gallery Stone (`#F3EFE7`) monograph layout,
pull-out vinyl sleeve hero, 16-record gatefold spine shelf, ScrollTrigger-synced
6-era monograph, Yoruba type specimen broadsheet, and Bariga → The O2
`25 · 03 · 2027` finale.

Prototypes 07 (`/lab/monochrome-anatomy`) and 08 (`/lab/vision-2027`) remain
untouched, and no production `(site)` routes or dependencies are modified.

## Skills and code inspected

- `AGENTS.md` — approval gate, `/lab` isolation, single motion library
  (`gsap`), Yoruba diacritics, and required checks.
- `src/app/lab/monochrome-anatomy/page.tsx` and
  `src/components/lab/MonochromeAnatomyLab.tsx` — Prototype 07 truth-first
  isometric units (`relay`, `rack`, `filter`) and orthogonal SVG dynasty
  diagram.
- `src/app/lab/vision-2027/page.tsx` and
  `src/components/lab/Vision2027Landing.tsx` — Prototype 08 pull-out vinyl hero,
  gatefold spine shelf, ScrollTrigger monograph, Yoruba type specimen, and
  Bariga → The O2 finale.
- `src/app/lab/page.tsx` — Lab showcase gallery.
- `src/lib/content.ts` and `src/lib/photos.ts` — archive loaders and album
  cover paths.

## Decisions and assumptions

1. **Unified Carbon / Stone + Live Spot Accent System**: Pair Prototype 08's
   `#0E0D0C` / `#F3EFE7` monograph cadence with Prototype 07's live **Danfo
   (`#E8A800`) / Oxide (`#D9381E`)** spot-accent switcher across every act,
   keeping WCAG AA contrast everywhere.
2. **Non-destructive combination**: Leave `MonochromeAnatomyLab.tsx` and
   `Vision2027Landing.tsx` untouched; build `src/app/lab/studio-2027/page.tsx`
   and `src/components/lab/Studio2027Prototype.tsx` cleanly.
3. **Zero new npm dependencies**: Use existing `gsap` + `ScrollTrigger`,
   `next/image`, `@phosphor-icons/react`, and Tailwind CSS v4.
4. **Strict accessibility & reduced motion**: Native `<button type="button">` /
   `<Link>` controls (`eslint-plugin-jsx-a11y` clean), `useSyncExternalStore`
   for the O2 countdown clock, and `gsap.matchMedia()` for reduced-motion
   parity.

## Files expected to touch

- `docs/prompts/29-prototype-09-studio-2027-fusion.md` (this prompt)
- `src/app/lab/studio-2027/page.tsx`
- `src/components/lab/Studio2027Prototype.tsx`
- `src/app/lab/page.tsx` (add `PROTOTYPE 09` and update count to Nine)

## Acceptance criteria

- `/lab` showcases `PROTOTYPE 09` ("2027 Studio Monograph & Anatomy") linking to
  `/lab/studio-2027`.
- `/lab/studio-2027` renders all six integrated acts cleanly across desktop and
  `390px` mobile:
  1. Pull-Out Vinyl Sleeve Hero + 4-col hairline telemetry + Danfo/Oxide switcher.
  2. 16-Record Gatefold Spine Shelf (`OV-01`–`OV-16`).
  3. Truth-First Isometric Anatomy Lab (3 units: `Embed Gate & Takedown Relay`,
     `Six-Era Discography Cartridge Rack`, `Three-Tier Verification Filter`).
  4. Stepped 6-Era Career Arc + ScrollTrigger-synced 6-Era Monograph.
  5. Orthogonal YBNL Dynasty Schematic (`graph.json`) + 2026 Catalogue Ledger &
     Interactive Yoruba Type Specimen.
  6. `5,003 KM` Bariga → The O2 (`25 · 03 · 2027`) Finale.
- `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass with zero errors.

## Checks to run

- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`
- `git diff --check` and `git status --short`

## Exact manual test steps

1. Run `npm run dev`, open `/lab`, and launch **PROTOTYPE 09** (`/lab/studio-2027`).
2. Toggle **Danfo** vs **Oxide** in the top utility rail and confirm spot accents
   update across the vinyl label, spines, isometric units, stepped arc, and
   dynasty schematic.
3. Switch pressing eras in **Act I**, open spines in **Act II**, test all 3
   isometric units + `Exploded Layers` in **Act III**, scroll through **Act IV**,
   filter/inspect nodes in **Act V**, and cycle the Yoruba Type Specimen.
4. Verify mobile (`390px`) layout and `prefers-reduced-motion: reduce`.

## Execution record

- User approved the prompt via the Yes/No panel on 10 December 2026.
- Built **Prototype 09 (`/lab/studio-2027`)** combining Prototype 07 and Prototype 08:
  - `src/app/lab/studio-2027/page.tsx`: loads all 6 eras, 16 chronological pressings (`OV-01`–`OV-16`), `embedMetrics`, 3-tier verification counts + real sample songs, curated 16-node / real-edge `graph.json` diagram data, 6 newest songs, and 8 Yoruba slang terms.
  - `src/components/lab/Studio2027Prototype.tsx`: Carbon (`#0E0D0C`) / Gallery Stone (`#F3EFE7`) 6-act fusion with live Danfo/Oxide spot switcher, Pull-Out Vinyl Hero + 4-col telemetry strip, 16-Record Gatefold Spine Shelf, 3-unit Truth-First Isometric Anatomy Lab, Stepped Career Arc + ScrollTrigger-synced 6-Era Monograph, Orthogonal YBNL Dynasty Schematic + 2026 Catalogue & Yoruba Type Specimen Broadsheet, and `5,003 KM` Bariga → The O2 (`25 · 03 · 2027`) finale.
  - `src/app/lab/page.tsx`: registered `PROTOTYPE 09` and updated gallery count to Nine.
- Checks run after edits:
  - `npx tsc --noEmit`: passed with 0 errors.
  - `npm run lint`: passed with 0 errors, 0 warnings.
  - `npm run build`: passed (`187/187` static pages generated, including `/lab` and `/lab/studio-2027`; sandboxed Turbopack hit a subprocess panic on `leaflet.css`, and unsandboxed `npm run build` succeeded cleanly). `prebuild` stamped `public/sw.js` version to `a6650bc205`.
  - `git diff --check`: clean.

