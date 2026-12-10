# 26 — Truth-first Anatomy visuals & orthogonal dynasty diagram (`/lab/monochrome-anatomy`)

Date: 10 December 2026

Requested work: "Great, now for the anatomy/diagram, ensure visuals generated are has direct meaning or impact, they shouldn't be random."
Status: approved and implemented locally (10 December 2026).

## Goal and scope

Upgrade Prototype 07 (`/lab/monochrome-anatomy`) so every isometric Anatomy
visual and every Diagram Design schematic element has direct archival meaning
and quantitative truth—removing arbitrary decorative geometry and disconnected
boxes:

1. Add a **Truth-First Visuals** rule section to
   `docs/research/2026-12-10-visual-tooling-direction-report.md`.
2. Compute and pass real quantitative archive metrics, 3-tier verification
   counts + real sample cuts, per-era track/album counts, and curated real
   nodes/edges from `content/influence/graph.json` in
   `src/app/lab/monochrome-anatomy/page.tsx`.
3. Rebuild Section 01 (Isometric Anatomy Workbench) and Section 04 (YBNL
   Dynasty Schematic) in `src/components/lab/MonochromeAnatomyLab.tsx` so:
   - **Unit 01 (`Embed Gate & Takedown Relay`)** simulates `resolveEmbed()`'s
     real consent latch, provider counts (`Spotify`, `YouTube`, `Audiomack`),
     and failover/takedown breaker states.
   - **Unit 02 (`Six-Era Discography Cartridge Rack`)** renders 6 real era
     cartridges plus a proportional top track-volume bar graph computed
     directly from each era's real album track count (`era.trackCount`).
   - **Unit 03 (`Three-Tier Catalogue Verification Filter`)** models the
     `verified` / `documented` / `lore` confidence ladder with live percentage
     bands and 3 real sample songs per tier.
   - **Section 04 (`YBNL Dynasty Orthogonal Schematic`)** renders real
     directional orthogonal SVG edges and relationship pills from
     `content/influence/graph.json` (including `empire -> fireboy [reach]`)
     paired with native accessible node buttons and a live archival dossier.

Scope remains strictly within `docs/`, `src/app/lab/monochrome-anatomy/`, and
`src/components/lab/MonochromeAnatomyLab.tsx`. Zero new npm dependencies and
zero edits to `(site)` routes.

## Skills and code inspected

- `AGENTS.md` — workflow gate, `/lab` isolation, single motion library
  (`gsap`), and required checks.
- `docs/ACCESSIBILITY.md` — `eslint-plugin-jsx-a11y` strict native-control
  rules, WCAG AA contrast, and `prefers-reduced-motion` parity.
- `docs/research/2026-12-10-visual-tooling-direction-report.md` — visual and
  tooling evaluation report.
- `src/lib/embeds.ts` — `resolveEmbed()` failover and takedown kill-switch
  behavior.
- `src/lib/content.ts` — `getEras()`, `getAlbums()`, `getSongs()`,
  `getInfluenceGraph()`.
- `content/influence/graph.json` and `content/songs/catalog.json` — real
  influence edges/nodes and catalogue verification status counts.
- `src/app/lab/monochrome-anatomy/page.tsx` and
  `src/components/lab/MonochromeAnatomyLab.tsx` — existing Prototype 07 files.

## Decisions and assumptions

1. **Truth-First Modeling**: Every isometric part, gauge, cartridge, ring fill,
   and diagram edge reflects real data from `content/` or real logic from
   `src/lib/embeds.ts`—no decorative floating orbs or unlabeled blocks.
2. **Strict `jsx-a11y` & keyboard safety**: All interactive pins, cartridges,
   tier selectors, breaker switches, and schematic nodes use native
   `<button type="button">` or `<Link>` elements (no click handlers on `<svg>`
   or `<g>`).
3. **Reduced motion**: GSAP transitions run through `gsap.context()` +
   `gsap.matchMedia()` so `(prefers-reduced-motion: reduce)` applies immediate
   static states (`duration: 0`).
4. **WCAG AA contrast**: Spot accent choices (`Danfo #F5B301` vs `Oxide #C8451B`)
   never place Danfo yellow text on light paper/white grounds.

## Files expected to touch

- `docs/prompts/26-truth-first-anatomy-and-dynasty-diagram.md` (this prompt)
- `docs/research/2026-12-10-visual-tooling-direction-report.md`
- `src/app/lab/monochrome-anatomy/page.tsx`
- `src/components/lab/MonochromeAnatomyLab.tsx`

## Acceptance criteria

- Unit 01 visibly switches its isometric relay arm and active bus rail across
  `Locked`, `Spotify Active`, `YouTube Failover`, and `Takedown Notice` while
  displaying real archive provider counts.
- Unit 02 scales its 6 isometric track-volume bars proportionally to real
  per-era `trackCount` values and slides each selected era cartridge forward
  with its real album titles and release/track counts.
- Unit 03 displays exact live `verified`, `documented`, and `lore` counts and
  percentages with 3 real sample cuts per tier and the editorial promotion
  ladder.
- Section 04 renders an orthogonal SVG schematic with real directional edges
  and relationship labels from `content/influence/graph.json`, edge-group
  filters, keyboard-accessible node selection, mobile fallback list, and live
  dossier readout.
- `npx tsc --noEmit`, `npm run lint`, and `npm run build` all pass with zero
  errors.

## Checks to run

- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`
- `git diff --check` and `git status --short`

## Exact manual test steps

1. Run `npm run dev` and open `/lab/monochrome-anatomy`.
2. In **Unit 01 (Embed Gate & Takedown Relay)**, toggle **Provider Consent**
   and **Simulate Takedown Breaker** (`None`, `Block Spotify`, `Block All`),
   then toggle **Exploded Layers** and inspect the live `resolveEmbed()` state.
3. Switch to **Unit 02 (Six-Era Cartridge Rack)**, click each of the 6 era
   cartridges (`01`–`06`), and toggle **Exploded View** to confirm proportional
   track bars and real album titles match each era.
4. Switch to **Unit 03 (Three-Tier Verification Filter)**, click **Verified**,
   **Documented**, and **Lore**, and verify real song counts, percentages, and
   sample tracks update in the inspector.
5. Scroll to **Section 04 (YBNL Dynasty Schematic)**, switch edge filters (`All
   Edges`, `Origins & Distribution`, `YBNL Signings`, `Producers & Peers`), and
   click/Tab-select nodes (such as `Empire`, `Fireboy DML`, `ID Cabasa`,
   `Olamide`) to verify connected edges highlight and the dossier lists real
   incoming/outgoing relationships.
6. Verify mobile (`390px`) layout and `prefers-reduced-motion: reduce`.

## Execution record

- User approved the prompt via the Yes/No panel on 10 December 2026.
- Added the Truth-First Visuals rule section (`§2`) to `docs/research/2026-12-10-visual-tooling-direction-report.md`.
- Updated `src/app/lab/monochrome-anatomy/page.tsx` to compute and pass real per-era track/album counts, `embedMetrics` (`spotifyCount`, `youtubeCount`, `audiomackCount`, `multiProviderCount`, `playableCount`, `totalSongs`), 3-tier verification counts + real sample cuts, and curated 16-node / real-edge diagram data from `content/influence/graph.json`.
- Rebuilt `src/components/lab/MonochromeAnatomyLab.tsx` with:
  - Unit 01 (`Embed Gate & Takedown Relay`): interactive `resolveEmbed()` simulator (`Consent: Granted/Locked`, `No Takedown / Block Spotify / Block All Providers`, `Exploded Layers`, live provider bus counts, and pivoting relay arm).
  - Unit 02 (`Six-Era Discography Cartridge Rack`): 6 labeled era cartridges + proportional isometric track-volume bars computed directly from `era.trackCount / maxEraTrackCount` and real album lists.
  - Unit 03 (`Three-Tier Catalogue Verification Filter`): 3 stacked isometric filter rings displaying real `verified` / `documented` / `lore` counts, percentages, editorial promotion rules, and 3 real sample songs per tier.
  - Section 04 (`YBNL Dynasty & Distribution Map`): orthogonal SVG diagram with directional arrowheads, relationship pills from `graph.json` (including the dashed `empire -> fireboy [reach]` rail), edge-group filters, native `<button type="button">` nodes, mobile fallback picker, and live dossier readout.
- Checks run after edits:
  - `npx tsc --noEmit` -> passed with 0 errors.
  - `npm run lint` -> passed with 0 errors, 0 warnings.
  - `npm run build` -> passed (`185/185` static pages generated; sandboxed Turbopack hit a subprocess panic on `globals.css`, and unsandboxed `npm run build` succeeded cleanly). `prebuild` stamped `public/sw.js` version to `064a9f1eef`.
  - `git diff --check` -> clean.

