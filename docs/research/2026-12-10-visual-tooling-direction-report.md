# Visual & Tooling Direction Report

Date: 10 December 2026  
Context: Evaluation of developer tools and visual references (`rwds` isometric hardware illustrations + `Monochrome Studio` editorial layout) against OlamideVerse's Afro-street editorial identity (`docs/VISUAL-IDENTITY.md`, `AGENTS.md`).

---

## 1. Executive Summary & Reference Synthesis

The five reference boards combine two distinct, complementary design languages that align strongly with OlamideVerse once grounded in its warm paper/ink base and Danfo/Oxide spot accents:

1. **Stream A — Isometric Mechanical Anatomy (Images 1–4, `Icons by rwds`)**
   - **Visual grammar**: Crisp uniform dark-ink stroke weights, rounded isometric hardware enclosures, cutaway cavities, glowing internal cores, modular ejecting cartridges, and open vault crates with floating tokens.
   - **Why it fits OlamideVerse**: Physical music and Lagos street artifacts (a Bariga broadcast deck, modular album cartridges, a discography vault crate) can explain the archive's structure as tangible objects rather than generic SaaS icons or cards.
   - **Palette translation**: Replace sci-fi mint/cyan fills with OlamideVerse's `--color-paper` (`#F4EFE6`), `--color-paper-dim` (`#E9E2D3`), `--color-ink` (`#181410`), `--color-danfo` (`#F5B301`), `--color-oxide` (`#C8451B`), and `--color-adire-tint` (`#D9DEF2`).

2. **Stream B — High-Contrast Monochrome Editorial Studio (Image 5, `Monochrome Studio`)**
   - **Visual grammar**: Stark ink-on-paper and paper-on-ink section alternation, ultra-condensed uppercase display headlines (`Anton` already matches this voice), `1px` hairline structural rules, numbered accordion rows (`01`–`06` with square `+ / −` toggles), ascending stepped progression blocks (`01` → `04+`), oversized folio counters (`01 / 06`), and a single sharp chromatic spot accent.
   - **Why it fits OlamideVerse**: Reinforces the paste-up music magazine posture (`AGENTS.md` §1) while tightening hairline discipline on dense archival sections (eras, discography indices, dynasty blueprints).
   - **Palette & accessibility translation**: Keep the warm `#181410` ink and `#F4EFE6` paper base rather than pure `#000`/`#FFF`, preserve full Yoruba diacritics (`Ọ ọ Ẹ ẹ Ṣ ṣ`), and pair `--color-danfo` or `--color-oxide` strictly within WCAG AA contrast rules (never Danfo yellow text directly on light paper).

---

## 2. Design Rule: Meaning Over Decoration (Truth-First Visuals)

Every Anatomy hardware illustration and Diagram Design schematic in OlamideVerse must map 1:1 to real archive data or runtime behavior—never decorative or random:

- **No arbitrary filler geometry**: No unlabeled blocks, generic floating orbs, or invented numbers. Every gauge, bar, ring fill, and cartridge corresponds to a real metric or record from `content/`.
- **State changes mirror real system logic**:
  - *Unit 01 (`Embed Gate & Takedown Relay`)* models `resolveEmbed()` (`src/lib/embeds.ts`): provider consent latch, live archive counts across Spotify/YouTube/Audiomack, and real failover/takedown breaker behavior.
  - *Unit 02 (`Six-Era Cartridge Rack`)* maps all 6 eras with proportional track-volume bars calculated directly from `era.trackCount / maxEraTrackCount` and real album titles per era.
  - *Unit 03 (`Three-Tier Verification Filter`)* renders the `verified` / `documented` / `lore` confidence ladder (`docs/CONTENT-TRIGGERS.md`) with exact percentage bands and real representative songs from each tier.
- **Schematics carry real directional edges**: The YBNL Dynasty diagram renders real orthogonal elbow paths, arrowheads, and relationship labels (`signed`, `inspired`, `shaped`, `distribution`, `reach`, `sessions`, `beats`, `produced`, `peer`, `collab`, `paved the way`) directly from `content/influence/graph.json`, never disconnected card columns.

---

## 3. Tool-by-Tool Evaluation Matrix

| Tool | URL | Verdict | Cost / Runtime | Rationale & OlamideVerse Fit |
| --- | --- | --- | --- | --- |
| **GSAP** | `https://gsap.com/` | **Keep / Primary** | Already installed (`^3.15.0`) | Drives all five named behaviors in `src/lib/motion.ts`. Covers both Stream B's editorial reveals/pins and Stream A's SVG stroke draws & exploded-part transitions (including `DrawSVG`, `MorphSVG`, and `SplitText` now free in GSAP 3.13+). |
| **Anatomy** | `https://github.com/wheresryan22/anatomy` | **Adopt** | Dev-time agent skill (`0 KB` runtime) | Generates geometry-audited, depth-sorted isometric mechanical SVGs and React components tied to state models—an exact match for Stream A hardware artifacts in `/snippets`, `/albums`, and `/lab`. |
| **Diagram Design** | `https://github.com/cathrynlavery/diagram-design` | **Adopt** | Dev-time agent skill (`0 KB` runtime) | Enforces `1px` hairline borders, zero drop shadows, tight typography, and restrained spot color ("anti-Mermaid slop")—ideal for Stream B's stepped progressions and `/influence` lineage schematics. |
| **Lenis** | `https://lenis.dev/` | **Adopt with guardrails** | Small runtime (~4–5 KB gz, optional future pass) | Enhances Stream B's long-form editorial scroll feel on `/`, `/biography`, and `/eras/[era]` when synced with GSAP `ScrollTrigger`. Guardrails: bypass under `prefers-reduced-motion: reduce`, and mark Leaflet `/impact` + modal drawers with `data-lenis-prevent`. |
| **React Flow** | `https://reactflow.dev/` | **Selective** | Heavy runtime (route-isolated only) | Only justified if `/influence` graduates from an editorial poster into a full pan/zoom interactive node canvas. Must be dynamically imported on `/influence` only (matching Leaflet's isolation on `/impact`). |
| **Anime.js** | `https://animejs.com/` | **Skip** | Duplicate runtime | Violates `AGENTS.md` §6 (single motion library; `anime.js` is explicitly disallowed) and duplicates GSAP. Keep all SVG/isometric motion in GSAP so `prefers-reduced-motion` stays unified. |
| **Tippy.js** | `https://atomiks.github.io/tippyjs/` | **Skip → replace** | Legacy Popper v2 runtime | Legacy wrapper with friction in React 19 + strict WCAG keyboard/focus rules. Replace with native HTML disclosure/Popover or `@floating-ui/react` for diagram hotspots, Yoruba diacritic notes, and chart citations. |
| **Split.js** | `https://split.js.org/` | **Skip for public pages** | Extra runtime | Draggable split panes read like an IDE/SaaS dashboard rather than a music magazine. Use clean CSS Grid splits on public archive routes; reserve Split.js at most for `/admin` MDX editing or `/lab`. |

---

## 4. Target Route Mapping

- **Home & `/eras` / `/eras/[era]`**: Stark monochrome section alternation (`bg-ink` / `bg-paper`), ultra-condensed `Anton` headlines, numbered `01`–`06` era accordion ledgers, and stepped horizontal career progression strips (`1px` hairlines, spot-accent top bar).
- **`/snippets` & `/albums`**: Interactive isometric hardware artifacts (Bariga broadcast deck, modular album cartridge bay, discography vault crate) built with uniform-stroke SVG geometry and GSAP assembled/exploded transitions.
- **`/influence`**: Hairline architectural YBNL dynasty schematic (`Coded Tunes / Mentors` → `Olamide` → `YBNL Roster` → `Collaborators & Alumni`) following Diagram Design's shadow-free `1px` grid discipline, with optional React Flow upgrade only if pan/zoom becomes a core requirement.

---

## 5. Phased Rollout Plan

1. **Phase 1 (Current — `/lab/monochrome-anatomy`)**: Prototype all five Stream A + Stream B patterns inside isolated `/lab` (`Prototype 07`) using zero new npm packages, real archive data (`getEras()`, `getAlbums()`, `getSongs()`, `getInfluenceGraph()`), existing GSAP, and full `eslint-plugin-jsx-a11y` + `prefers-reduced-motion` compliance.
2. **Phase 2 (Review & Calibration)**: Review Danfo Yellow vs Oxide Red spot-accent modes, isometric hardware interactions, and mobile (`390px`) stacking in `/lab/monochrome-anatomy` before touching any `(site)` route.
3. **Phase 3 (Selective Graduation)**: Graduate approved patterns individually (e.g., hairline lineage schematic into `/influence`, stepped progression into `/eras`, optional Lenis smooth-scroll pass gated by `prefers-reduced-motion` and `data-lenis-prevent`).
