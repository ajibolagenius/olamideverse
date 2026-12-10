# 25 — Visual & Tooling Direction Report + Prototype 07 (`/lab/monochrome-anatomy`)

Date: 10 December 2026

Requested work: "document this report" and "prototype as you've mentioned into /lab"
Status: approved and implemented locally (10 December 2026).

## Goal and scope

1. Document the visual/UI direction synthesis and 8-tool evaluation report in
   `docs/research/2026-12-10-visual-tooling-direction-report.md`.
2. Build **Prototype 07 (`/lab/monochrome-anatomy`)** inside the isolated `/lab`
   showcase to test the fusion of two reference directions—high-contrast
   monochrome editorial studio layouts (`Monochrome Studio`) and crisp
   uniform-stroke isometric mechanical artifacts (`rwds` / Anatomy)—adapted to
   OlamideVerse's paper/ink + Danfo/Oxide palette and grounded in real archive
   data (`getEras()`, `getAlbums()`, `getSongs()`, `getInfluenceGraph()`).
3. Register Prototype 07 in the `/lab` index gallery (`src/app/lab/page.tsx`).

Scope stays strictly inside `docs/`, `src/app/lab/`, and `src/components/lab/`.
No production `(site)` routes, schemas, backend/CMS code, or package
dependencies are modified.

## Skills and code inspected

- `AGENTS.md` — workflow gate, UI constraints, `/lab` isolation, single motion
  library (`gsap`), mandatory disclaimer, and required checks.
- `docs/VISUAL-IDENTITY.md` and `src/app/globals.css` — palette tokens
  (`--color-paper`, `--color-ink`, `--color-danfo`, `--color-oxide`,
  `--color-adire`, `--color-palm`), typography (`Anton`, `Archivo`), and
  Yoruba diacritic preservation.
- `docs/ACCESSIBILITY.md` — `eslint-plugin-jsx-a11y` strict enforcement, native
  interactive controls, WCAG AA contrast, and `prefers-reduced-motion` static
  states.
- `src/lib/motion.ts` — existing GSAP + `ScrollTrigger` setup and
  `gsap.matchMedia()` pattern.
- `src/app/lab/layout.tsx`, `src/app/lab/page.tsx`, and
  `src/app/lab/lineage/page.tsx` — existing Lab shell, disclaimer strip,
  gallery card format, and Server-to-Client data passing.
- `docs/prompts/07-complete-lab-prototype-suite.md` — prior `/lab` suite
  conventions.
- `src/lib/content.ts` — `getEras()`, `getAlbums()`, `getSongs()`,
  `getInfluenceGraph()`.

## Decisions and assumptions

1. **Zero new runtime dependencies**: Prototype 07 uses already-installed
   `gsap` (`^3.15.0`), React 19 state, Tailwind CSS v4 tokens, depth-sorted
   uniform-stroke isometric SVGs, and accessible native disclosure buttons.
   `lenis`, `animejs`, `tippy.js`, `split.js`, and `@xyflow/react` are NOT
   installed.
2. **Palette & contrast compliance**: Replace reference mint/red defaults with
   OlamideVerse tokens (`--color-paper` `#F4EFE6`, `--color-ink` `#181410`,
   `--color-danfo` `#F5B301`, `--color-oxide` `#C8451B`). Include a live
   Spot Accent switcher (`Danfo Yellow` vs `Oxide Red`) using WCAG-AA pairs
   (never placing `--color-danfo` text directly on light paper/white).
3. **Strict `jsx-a11y` & keyboard accessibility**: All interactive isometric
   hotspots, accordion rows, stepped progression cards, and tabs use native
   `<button type="button">` or `<Link>` elements with `aria-expanded` /
   `aria-pressed` and `aria-live="polite"` inspector readouts.
4. **Reduced motion**: GSAP transitions inside `MonochromeAnatomyLab.tsx` use
   `gsap.context()` and `gsap.matchMedia()` so `(prefers-reduced-motion: reduce)`
   renders clean static states with zero looping motion.
5. **Mandatory disclaimer**: Automatically inherited via `src/app/lab/layout.tsx`.

## Files expected to touch

- `docs/prompts/25-visual-tooling-report-and-lab-prototype.md` (this prompt)
- `docs/research/2026-12-10-visual-tooling-direction-report.md` (visual &
  tooling evaluation report)
- `src/components/lab/MonochromeAnatomyLab.tsx` (interactive client
  prototype: Monochrome Masthead, 3-unit Isometric Anatomy Workbench with
  Assembled/Exploded toggle & native hotspot inspector, Numbered Era Accordion,
  Stepped Progression Strip, and 1px-Hairline Dynasty Schematic)
- `src/app/lab/monochrome-anatomy/page.tsx` (Server Component route loading real
  archive data)
- `src/app/lab/page.tsx` (add Prototype 07 card and update count from Six to
  Seven)

## Requirements and security considerations

1. Purely presentational prototype in `/lab`; no writes to Supabase, no secrets,
   no external API calls, and no third-party embeds or hosted audio.
2. All links point to existing internal archive routes (`/eras/[slug]`,
   `/albums/[slug]`, `/influence`, `/songs`).
3. Responsive down to `390px` mobile width while preserving the editorial grid
   on desktop.

## Acceptance criteria

- `docs/research/2026-12-10-visual-tooling-direction-report.md` documents the
  reference synthesis, all 8 tools with clear Adopt / Selective / Skip
  decisions, route mapping, and rollout plan.
- `/lab` lists all 7 prototypes including `PROTOTYPE 07` linking to
  `/lab/monochrome-anatomy`.
- `/lab/monochrome-anatomy` renders:
  1. Monochrome Studio masthead with Danfo/Oxide spot-accent switcher and live
     archive metrics.
  2. Interactive 3-unit Isometric Anatomy Workbench (`Broadcast Deck`,
     `Cartridge Core`, `Vault Crate`) with `Assembled` / `Exploded View`
     toggle, unit mechanism toggle, and keyboard-accessible hotspot inspector.
  3. Numbered `01`–`06` Era Accordion backed by real `getEras()` data.
  4. Stepped `01`→`06` horizontal progression strip with interactive era readout.
  5. 1px-hairline shadow-free YBNL Dynasty schematic backed by real
     `getInfluenceGraph()` nodes.
- Mandatory checks pass: `npx tsc --noEmit`, `npm run lint`, and `npm run build`
  with `/lab` and `/lab/monochrome-anatomy` cleanly built.

## Checks to run

- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`
- `git diff --check` and `git status --short`

## Exact manual test steps

1. Run `npm run dev` and open `/lab`. Confirm `PROTOTYPE 07` ("Monochrome
   Editorial & Isometric Anatomy") appears in the showcase grid and launches
   `/lab/monochrome-anatomy`.
2. On `/lab/monochrome-anatomy`, toggle between **Danfo Yellow** and **Oxide
   Red** in the masthead and verify the spot accent updates across the page.
3. In the Isometric Anatomy Workbench, switch between **01 · Broadcast Deck**,
   **02 · Cartridge Core**, and **03 · Vault Crate**; toggle **Exploded View**
   and each unit's mechanism button; activate numbered hotspot pins (`01`–`04`)
   via mouse and keyboard `Tab`/`Enter` to verify the inspector updates.
4. Expand and collapse rows `01`–`06` in the Era Accordion and click through the
   stepped career progression blocks.
5. Inspect the 1px-hairline YBNL Dynasty Schematic and verify mobile layout at
   `390px` viewport width and with `prefers-reduced-motion: reduce`.

## Execution record

- User approved the prompt via the Yes/No panel on 10 December 2026.
- Documented the visual/UI direction synthesis and 8-tool evaluation report in `docs/research/2026-12-10-visual-tooling-direction-report.md`.
- Built Prototype 07 in `/lab`:
  - `src/components/lab/MonochromeAnatomyLab.tsx`: Monochrome Studio masthead with Danfo/Oxide spot-accent switcher, 3-unit Isometric Anatomy Workbench (`Bariga Broadcast Deck`, `YBNL Modular Cartridge Core`, `Discography Vault Crate`) with GSAP `Assembled` / `Exploded View` + mechanism toggles and native keyboard-accessible hotspot inspector, `01`–`06` Era Accordion, stepped horizontal progression strip, and 1px-hairline YBNL Dynasty schematic.
  - `src/app/lab/monochrome-anatomy/page.tsx`: Server route loading `getEras()`, `getAlbums()`, `getSongs()`, and `getInfluenceGraph()`.
  - `src/app/lab/page.tsx`: Added `PROTOTYPE 07` to the `/lab` showcase grid and updated copy from six to seven explorations.
- Checks run after edits:
  - `npx tsc --noEmit` -> passed with 0 errors.
  - `npm run lint` -> passed with 0 errors.
  - `npm run build` -> passed (`185/185` static pages generated, including `/lab` and `/lab/monochrome-anatomy`; sandboxed Turbopack hit a subprocess panic on `leaflet.css`, and unsandboxed `npm run build` succeeded cleanly). `prebuild` stamped `public/sw.js` version to `064a9f1eef`.
  - `git diff --check` -> clean.

