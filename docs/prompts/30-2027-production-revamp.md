# Prompt 30 — 2027 Studio Monograph & Anatomy Production Revamp (`feat/2027-studio-monograph`)

Date: 2026-12-10  
Target Branch: `feat/2027-studio-monograph` (created from `main` after approval)  
Blueprint: `docs/research/2026-12-10-2027-production-revamp-blueprint.md`  
Anatomy Selector Reference: `docs/design/2027-anatomy-options.html`

---

## 1. Goal

Promote **Prototype 09 (`2027 Studio Monograph & Anatomy`, `/lab/studio-2027`)** to production across the entire OlamideVerse application on branch `feat/2027-studio-monograph`—unifying every public `(site)` page, shared chrome, `PlayerDock`, all 17 Open Graph / dynamic OG / story image generators, and Driver.js product tours under a coherent **Carbon (`#0E0D0C`) / Gallery Stone (`#F3EFE7`)** monograph system while preserving OlamideVerse's archival uniqueness, core logic, embeds-only legal posture, static-first content layer, Yoruba diacritics, accessibility, and `390px` mobile responsiveness.

---

## 2. Skills & Reference Docs Read

- `node_modules/next/dist/docs/` — Next.js 16 App Router conventions, metadata/OG images, server/client boundaries
- `tailwindcss` — Tailwind v4 `@theme` and `@utility` patterns
- `gsap-web` & `gsap-scrolltrigger-storytelling` — `gsap.matchMedia()` ScrollTrigger reveals and reduced-motion states
- `wcag-audit-patterns` — WCAG 2.2 AA contrast, focus management, keyboard semantics, native `<button>` controls
- `seo-aeo-best-practices` — Open Graph & dynamic metadata cards
- `secure-me` — security boundaries, `resolveEmbed()`, RLS, and client/server secret separation
- `docs/research/2026-12-10-visual-tooling-direction-report.md` — Truth-First Visuals rule & tool evaluation
- `docs/research/2026-12-10-2027-production-revamp-blueprint.md` — complete surface inventory & rollout plan
- `docs/design/2027-anatomy-options.html` — verified Option A Turntable hardware SVG spec

---

## 3. Code & Config Inspected

- Global styles & fonts: `src/app/globals.css`, `src/app/layout.tsx`, `src/app/(site)/layout.tsx`
- Motion & shell: `src/components/MotionRoot.tsx`, `src/lib/motion.ts`, `src/components/chrome/SiteHeader.tsx`, `src/components/chrome/SiteFooter.tsx`, `src/components/chrome/DisclaimerStrip.tsx`, `src/components/chrome/SeasonalBanner.tsx`, `src/components/chrome/Ticker.tsx`
- Shared UI & player: `src/components/ui/PageHeader.tsx`, `src/components/ui/DoorCard.tsx`, `src/components/ui/SectionLabel.tsx`, `src/components/PosterHero.tsx`, `src/components/player/PlayerDock.tsx`, `src/components/OnThisDay.tsx`, `src/components/InstallPrompt.tsx`
- Core & specialty pages/components: `src/app/(site)/page.tsx`, `src/components/lab/Studio2027Prototype.tsx`, `src/components/InfluenceViewSwitcher.tsx`, `src/components/InfluenceGraph.tsx`, `src/components/LineageBlueprint.tsx`, `src/components/ImpactViewSwitcher.tsx`, `src/components/ImpactMapCanvas.tsx`
- Tours & OG generators: `src/lib/tours.ts`, `src/components/tours/ArchiveExpeditionWidget.tsx`, `src/components/tours/ContextualHints.tsx`, `src/lib/og-default.tsx`, `src/lib/og-snippet.tsx`, `src/app/og/route.tsx`, `src/app/(site)/albums/[slug]/opengraph-image.tsx`, `src/app/(site)/eras/[era]/opengraph-image.tsx`, `src/app/(site)/fanzone/fans/[handle]/opengraph-image.tsx`
- Dependencies: `package.json` (`next ^16.2.12`, `react 19.2.4`, `gsap ^3.15.0`, `driver.js ^1.10.2`, `leaflet ^1.9.4`, `react-leaflet ^5.0.0`, `@phosphor-icons/react ^2.1.10`, `zod ^4.4.3`)

---

## 4. Confirmed Decisions & Non-Negotiable Invariants

### Confirmed User Decisions
1. **Selected Anatomy**: **Option A — Direct-Drive 1200 Studio Turntable** (`src/components/anatomy/DirectDriveTurntable.tsx`) — brushed aluminum/gunmetal plinth, 36-pip strobe platter, spinning vinyl sheen, pivoting brass S-tonearm across all 6 eras (`2011 Rapsodi` -> `2026 Time and Space`), pitch slider, amber strobe lamp, lift-platter direct-drive stator cutaway, wired 1:1 to live `content/` era & album counts.
2. **Confirmed Tooling Stack**:
   - **GSAP + ScrollTrigger** (`^3.15.0`, already installed): single motion runtime (`gsap.matchMedia()`).
   - **Lenis** (`lenis`): smooth editorial scrolling synced to `ScrollTrigger.update` + `gsap.ticker`, strictly disabled under `prefers-reduced-motion: reduce`, honoring `data-lenis-prevent` on interactive canvases/drawers.
   - **Floating UI (`@floating-ui/react`)**: accessible hover/focus/click callout popovers replacing legacy Tippy.js — used on Option A turntable hardware specs, Yoruba diacritic tonal glosses, and song/album chart citations.
   - **React Flow (`@xyflow/react`)**: interactive lineage graph on `/influence`, dynamically imported (`ssr: false`) and wrapped in `data-lenis-prevent`.
   - **Explicitly Skipped**: `animejs`, `tippy.js`, and `split.js`.
3. **Branch & Default Spot Accent**: Branch `feat/2027-studio-monograph` off `main`; default spot accent is **Danfo Gold (`#E8A800`)** with live **Danfo / Signal Oxide (`#D9381E`)** switcher persisted in `localStorage`.

### Preserved Archive Invariants
- **Embeds-only legal posture**: `src/lib/embeds.ts` (`resolveEmbed()`, `blocked_embeds` kill-switch) and user-consent gating remain completely untouched. Never host or proxy media.
- **Static-first content**: `content/` + `src/lib/content.ts` + Zod schemas remain the primary data source so all public routes render even when Supabase is offline or flags are disabled.
- **Yoruba diacritics**: Keep `public/fonts/*-vietnamese.woff2` `unicode-range` `@font-face` rules intact in `src/app/globals.css`. Never switch to `next/font/local`.
- **Mandatory disclaimer & seasonal banner**: `DisclaimerStrip` stays visible across every page and asset; `SeasonalBanner` remains `sticky top-0 z-[45]` publishing `--ov-seasonal-banner-h` above `SiteHeader` (`sticky top-[var(--ov-seasonal-banner-h,0px)] z-40`) through January 7th.
- **Anti-slop & contrast standard**: Carbon `#0E0D0C` / Stone `#F3EFE7`, `1px` architectural hairlines, sharp `0px` corners on editorial bands, zero `rounded-3xl` glassmorphism, zero `animate-pulse` dots, zero `<Sparkle>` clichés, and never yellow/gold text on light Stone/White grounds (`--color-spot-on-light` enforces WCAG AA contrast).

---

## 5. Files Expected to Touch

### Milestone 1 — Foundation, Tokens, Runtime & Global Chrome
- `package.json`, `package-lock.json` (add `lenis`, `@floating-ui/react`, `@xyflow/react`)
- `src/app/globals.css`
- `src/lib/spot-accent.ts` *(new)*
- `src/components/ui/SpotAccentToggle.tsx` *(new)*
- `src/components/ui/FloatingCallout.tsx` *(new)*
- `src/components/MotionRoot.tsx` & `src/lib/motion.ts`
- `src/components/chrome/SiteHeader.tsx`, `SiteFooter.tsx`, `DisclaimerStrip.tsx`, `Ticker.tsx`
- `src/components/player/PlayerDock.tsx`
- `src/components/ui/PageHeader.tsx`, `DoorCard.tsx`, `SectionLabel.tsx`, `src/components/PosterHero.tsx`, `src/components/OnThisDay.tsx`, `src/components/InstallPrompt.tsx`

### Milestone 2 — Realistic Option A Anatomy Module
- `src/components/anatomy/DirectDriveTurntable.tsx` *(new)*

### Milestone 3 — Core Editorial & Discovery Pages
- `src/app/(site)/page.tsx`, `src/components/HomeMonograph.tsx` *(new)*
- `src/app/(site)/eras/page.tsx`, `src/app/(site)/eras/[era]/page.tsx`, `src/components/EraCard.tsx`, `EraMoments.tsx`, `CareerSpine.tsx`, `NextChapterCta.tsx`
- `src/app/(site)/albums/page.tsx`, `src/app/(site)/albums/[slug]/page.tsx`, `src/components/AlbumGrid.tsx`, `AlbumCard.tsx`, `VinylCrate.tsx`, `Tracklist.tsx`, `RelatedAlbums.tsx`
- `src/app/(site)/songs/page.tsx`, `src/components/SongCatalog.tsx`

### Milestone 4 — React Flow `/influence`, `/impact`, `/slang`, `/snippets`, & Remaining `(site)` Pages
- `src/components/InfluenceFlowCanvas.tsx` *(new)*, `src/components/InfluenceViewSwitcher.tsx`, `src/components/LineageBlueprint.tsx`, `src/components/InfluenceGraph.tsx`, `src/app/(site)/influence/page.tsx`
- `src/app/(site)/impact/page.tsx`, `src/components/ImpactViewSwitcher.tsx`, `ImpactMap.tsx`, `ImpactMapCanvas.tsx`, `DanfoTransitMap.tsx`
- `src/app/(site)/slang/page.tsx`, `src/components/SlangGrid.tsx`
- `src/app/(site)/snippets/page.tsx`, `src/app/(site)/snippets/[id]/page.tsx`, `src/components/SnippetGrid.tsx`, `AudiogramCard.tsx`, `ShareSnippet.tsx`, `ShareToStory.tsx`
- `src/app/(site)/media/page.tsx` (`MediaGrid.tsx`), `biography/page.tsx`, `about/page.tsx`, `changelog/page.tsx`, `legal/page.tsx`, `search/page.tsx` (`SearchView.tsx`), `saved/page.tsx` (`SavedList.tsx`, `SaveOfflineButton.tsx`), `fanzone/page.tsx`, `fanzone/fans/page.tsx`, `fanzone/fans/[handle]/page.tsx`, `src/app/(site)/not-found.tsx` (and supporting components if needed)

### Milestone 5 — All 17 Open Graph / Story Generators & Driver.js Tours
- `src/lib/og-default.tsx`, `src/lib/og-snippet.tsx`
- `src/app/(site)/albums/[slug]/opengraph-image.tsx`
- `src/app/(site)/eras/[era]/opengraph-image.tsx`
- `src/app/(site)/fanzone/fans/[handle]/opengraph-image.tsx`
- Verify all 15 static `opengraph-image.tsx` files, `src/app/og/route.tsx`, `src/app/(site)/snippets/[id]/opengraph-image.tsx`, and `src/app/(site)/snippets/[id]/story/route.tsx`
- `src/lib/tours.ts`, `src/components/tours/ArchiveExpeditionWidget.tsx`, `src/components/tours/ContextualHints.tsx`

---

## 6. Requirements

### Milestone 1 — Branch, Packages, Tokens & Global Shell
1. Branch `feat/2027-studio-monograph` from `main` cleanly and install `lenis`, `@floating-ui/react`, and `@xyflow/react`.
2. Extend `src/app/globals.css` with 2027 Carbon `#0E0D0C` / Stone `#F3EFE7` tokens, `--color-spot` (`#E8A800` default / `[data-spot="oxide"]` `#D9381E`), WCAG-safe `--color-spot-on-light`, Lenis CSS rules, Carbon/Stone Driver.js popover styles, and `.ov-react-flow` theme styles.
3. Implement `src/lib/spot-accent.ts` (`useSyncExternalStore` + `localStorage` + `dataset.spot`) and `src/components/ui/SpotAccentToggle.tsx`.
4. Implement accessible `src/components/ui/FloatingCallout.tsx` (`@floating-ui/react` hover/focus/click + Escape dismiss).
5. Wire Lenis in `MotionRoot.tsx` / `src/lib/motion.ts` strictly inside `(prefers-reduced-motion: no-preference)`, synchronized with `ScrollTrigger.update` and `gsap.ticker`, cleanly torn down on navigation/unmount.
6. Upgrade `SiteHeader`, `SiteFooter`, `DisclaimerStrip`, `Ticker`, `PlayerDock`, and shared editorial UI primitives to the 2027 Monograph hairline grammar while preserving every `data-tour` / `#nav-*` / `#ov-player-dock` selector and sticky `--ov-seasonal-banner-h` offset.

### Milestone 2 — Option A Direct-Drive 1200 Studio Turntable
1. Build `src/components/anatomy/DirectDriveTurntable.tsx` based on Option A in `docs/design/2027-anatomy-options.html`:
   - Accepts live era & album props from `content/`.
   - Renders the multi-tone brushed metal plinth, 36-pip strobe platter, spinning vinyl sheen, pivoting brass S-tonearm cueing to each of the 6 eras (`2011 Rapsodi` -> `2026 Time and Space`), pitch slider, strobe lamp, and lift-platter stator cutaway.
   - Uses native `<button type="button">` controls + `<FloatingCallout>` hardware callouts (never `onClick` on `<svg>`/`<g>`).
   - Uses `gsap.matchMedia()` for spinning/tonearm transitions (`no-preference`) vs crisp static cue state (`reduce`).

### Milestone 3 — Core Editorial & Discovery Pages
1. Revamp `/` (`src/app/(site)/page.tsx` + `HomeMonograph.tsx`) into Prototype 09's alternating Carbon/Stone studio monograph powered 100% by `content/` data: Option A Turntable hero, 16-Record Gatefold Spine Shelf preview (using real `ALBUM_COVERS` via `next/image`), Stepped 6-Era Progression, Sound & Living Yoruba broadsheet + `OnThisDay`, and `5,003 KM` Bariga -> The O2 (`25 · 03 · 2027`) finale.
2. Revamp `/eras`, `/eras/[era]`, `/albums`, `/albums/[slug]`, and `/songs` to match the 2027 monograph system while keeping `#ov-crate-switcher`, `#ov-dossier-switcher`, `Tracklist` player dispatch, `FavoriteButton`, `chartPositions`, and Floating UI citation callouts.

### Milestone 4 — React Flow `/influence`, `/impact`, `/slang`, `/snippets`, & Remaining Routes
1. Build `src/components/InfluenceFlowCanvas.tsx` with `@xyflow/react` (custom Carbon/Stone `1px` architectural nodes, directional labeled edges, `<Controls />`, `<MiniMap />`, `<Background />`, role/YBNL roster filter, live dossier drawer, `data-lenis-prevent`), dynamically imported inside `InfluenceViewSwitcher.tsx`. Preserve `#ov-influence-switcher` and toggle to `LineageBlueprint`.
2. Revamp `/impact` (preserving `#ov-transit-switcher` and adding `data-lenis-prevent` on Leaflet), `/slang` (interactive Swiss-Foundry Yoruba Type Specimen + `@floating-ui/react` tonal glosses + preserved `#ov-slang-switcher`), `/snippets` & `/snippets/[id]` (preserved `#ov-snippets-switcher`), `/media`, `/biography`, `/about`, `/changelog`, `/legal`, `/search`, `/saved`, `/fanzone/*`, and `not-found.tsx`.

### Milestone 5 — Open Graph Cards & Driver.js Tours
1. Redesign `src/lib/og-default.tsx`, `src/lib/og-snippet.tsx`, and the dynamic OG routes (`albums/[slug]/opengraph-image.tsx`, `eras/[era]/opengraph-image.tsx`, `fanzone/fans/[handle]/opengraph-image.tsx`) to the 2027 Carbon `#0E0D0C` / Stone `#F3EFE7` `1px` architectural monograph grid (`OV-2027`, preserved `Anton` + `Archivo` Yoruba diacritics, mandatory fan-archive disclaimer line). Verify all 15 static `opengraph-image.tsx` + `story/route.tsx` routes.
2. Update `src/lib/tours.ts`, `ArchiveExpeditionWidget.tsx` (removing `<Sparkle>` and `animate-pulse`, adding `data-lenis-prevent` on scroll area, tightening `390px` mobile footer footprint), and `ContextualHints.tsx` so every step aligns cleanly with the 2027 DOM.

---

## 7. Security & Quality Considerations

- Zero new secrets or `.env*` variables required; `SUPABASE_SERVICE_ROLE_KEY` stays server-only in `src/lib/supabase/admin.ts` and `scripts/`.
- Embed takedown kill-switch (`blocked_embeds`) and `resolveEmbed()` stay authoritative across `/` -> `/songs` -> `PlayerDock`.
- Zero `dangerouslySetInnerHTML`; external React Flow / Floating UI interactions stay XSS-safe.
- Strict React 19 ESLint compliance (`useSyncExternalStore` instead of synchronous `setState` in `useEffect`) and strict `jsx-a11y` (no `onClick` on `<svg>`/`<g>`, full keyboard Escape/Tab/Enter support, `prefers-reduced-motion: reduce` support, WCAG AA contrast).

---

## 8. Acceptance Criteria & Verification Checks

### Automated Checks (Required Before Closeout)
1. `npm run check:embed-ids` -> exit `0`.
2. `npx tsc --noEmit` -> exit `0` (zero TypeScript errors).
3. `npm run lint` -> exit `0` (zero ESLint / `jsx-a11y` / React 19 hook errors).
4. `npm run build` -> exit `0` (all static routes, dynamic routes, and OG/story routes compile cleanly; if macOS Turbopack panics in sandbox, verify cleanly outside sandbox with identical `toolSummary`).
5. `git diff --check` -> exit `0`.

### Exact Manual Test Steps
1. Run `npm run dev` and open `http://localhost:3000`.
2. Verify sticky `SeasonalBanner` (`Dec 1 - Jan 7`) and `SiteHeader` docking, and toggle `Danfo / Oxide` accent in the header (verify `--color-spot` updates across buttons, badges, and Option A turntable accents, persisting on reload).
3. Scroll `/` smoothly (Lenis active under normal motion), interact with `DirectDriveTurntable` (cue each of the 6 eras, toggle power, toggle platter cutaway, inspect pitch slider & `@floating-ui/react` hardware callouts via hover/focus/Escape).
4. Inspect Gatefold Spine Shelf -> navigate to `/albums` (`Vinyl Crate` + `Card Grid`) and `/albums/[slug]` -> click a track play button to open `PlayerDock` (`#ov-player-dock`) and confirm playback persists across route changes.
5. Visit `/influence` -> test pan/zoom, YBNL filter, and node selection in `@xyflow/react` Canvas (confirm page doesn't double-scroll due to `data-lenis-prevent`), then switch to `Dynasty Lineage Matrix`.
6. Visit `/impact` (verify Leaflet wheel/pan + Danfo Transit schematic), `/slang` (verify Yoruba diacritics `Ọ ọ Ẹ ẹ Ṣ ṣ` + Floating UI glosses), `/songs` (filters + playback), `/snippets` + `/snippets/[id]`, `/eras` + `/eras/[era]`, `/media`, `/biography`, `/about`, `/legal`, `/search`, `/saved`.
7. Test mobile responsive layout at `390px` viewport width (no horizontal overflow, bottom-sheet drawer focus trap, compact `ArchiveExpeditionWidget`) and verify Driver.js tour from `ArchiveExpeditionWidget` -> `Full Archive Tour`.
8. Test `prefers-reduced-motion: reduce` in DevTools: Lenis disables cleanly, Option A vinyl spin stops at static cue position, and all sections remain immediately visible.
9. Inspect generated OG routes (`/opengraph-image`, `/albums/carpe-diem/opengraph-image`, `/eras/the-upstart/opengraph-image`, `/snippets/<id>/story`).

---

## 9. Execution Record

- **Branch**: `feat/2027-studio-monograph` (created from `main`)
- **Installed Packages**: `lenis`, `@floating-ui/react`, `@xyflow/react`
- **Automated Checks (Verified Post-Edit)**:
  - `npm run check:embed-ids` -> exit `0` (`embed ID validators + kill-switch: all checks passed`)
  - `npx tsc --noEmit` -> exit `0`
  - `npm run lint` -> exit `0` (fixed ESLint `react-hooks/refs` in `FloatingCallout.tsx` using state callback elements)
  - `npm run build` -> exit `0` (Next.js `16.2.12` Turbopack compiled in `4.3s`, TypeScript `7.1s`, generated `187/187` static/SSG/OG pages cleanly; `public/sw.js` stamped to `c7693cd9fc` by `prebuild`; retried unsandboxed due to macOS sandbox worker process limit on `@xyflow/react/dist/style.css`)
  - `git diff --check` -> exit `0`

