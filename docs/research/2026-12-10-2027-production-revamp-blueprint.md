# OlamideVerse 2027 Production Revamp Blueprint (Prototype 09 Promotion)

Date: 10 December 2026  
Target Branch (Phase 1+): `feat/2027-studio-monograph`  
Interactive Anatomy Picker: `docs/design/2027-anatomy-options.html`

---

## 1. Executive Objective

Promote **Prototype 09 (`2027 Studio Monograph & Anatomy`)** from `/lab/studio-2027` across the entire OlamideVerse production application on a dedicated feature branch—unifying every public route, component, Open Graph card, dynamic story image, and Driver.js product tour under one coherent **Carbon (`#0E0D0C`) / Gallery Stone (`#F3EFE7`)** monograph grammar with realistic, content-bound **Anatomy** instruments and **Diagram Design** schematics.

---

## 2. Non-Negotiable Archive Invariants Retained

No visual upgrade may compromise OlamideVerse's core architecture, legal posture, or static-first reliability:

1. **Embeds-Only Legal Posture (`src/lib/embeds.ts`, `src/components/EmbedFrame.tsx`, `src/lib/security/urls.ts`)**
   - Zero hosted audio or video. Every track uses third-party embeds (Spotify / YouTube / YouTube Music / Audiomack) gated by explicit user provider consent and policed by `resolveEmbed()`'s takedown kill-switch (`blocked_embeds`).
2. **Static-First Content & Zod Validation (`src/lib/content.ts`, `src/lib/content-schema.ts`)**
   - Archive pages render cleanly from `content/` MDX/JSON even when Supabase is unreachable or flags are off. CMS overrides remain gated behind `useCmsContent`.
3. **Full Yoruba Diacritics (`src/app/globals.css`, `public/fonts/*-vietnamese.woff2`)**
   - Keep `*-vietnamese.woff2` `unicode-range` font declarations intact (no `next/font/local`) so `Ọ ọ Ẹ ẹ Ṣ ṣ` and tonal markings render accurately on display and body scales, plus screen readers.
4. **Mandatory Disclaimer & Seasonal Lagos Ribbon (`src/components/chrome/DisclaimerStrip.tsx`, `SeasonalBanner.tsx`)**
   - `"Not affiliated with Olamide or YBNL Nation"` remains visible across every route. `SeasonalBanner` remains sticky above `SiteHeader` through January 7th and auto-hides from January 8th onward.
5. **Feature-Flagged Fan Zone & Admin Isolation (`src/lib/settings.ts`, `src/lib/supabase/`)**
   - Fan Zone (`fanzone`, `comments`, `polls`) and Admin (`/admin`) stay behind existing flags and RLS / server-only `SUPABASE_SERVICE_ROLE_KEY` boundaries.

---

## 3. 2027 Design System & Tooling Stack

### A. Visual Tokens (`src/app/globals.css`)
- **Grounds**: Carbon `#0E0D0C` (dark monograph acts) alternating with Gallery Stone `#F3EFE7` (editorial reading & ledger acts), plus anodized `#161412` and crisp `#FFFFFF` instrument plates.
- **Spot Accents**: Danfo Gold `#E8A800` (default) and Signal Oxide `#D9381E` (live theme toggle + emphasis), always enforcing WCAG AA foreground/background pairs (never gold text on light stone/white).
- **Rules & Geometry**: `1px` architectural hairlines, sharp `0px` corners on editorial bands, and four-tone isometric shading inside hardware Anatomy figures.

### B. Tooling Integration Map (Grounded in `docs/research/2026-12-10-visual-tooling-direction-report.md`)
| Tool | Role in 2027 Production Revamp | Guardrails & Isolation |
| --- | --- | --- |
| **GSAP + ScrollTrigger** (`^3.15.0`, installed) | Single motion runtime: ScrollTrigger chapter tracking, vinyl sleeve pull-outs, gatefold reveals, and realistic Anatomy state transitions. | All behaviors registered via `gsap.matchMedia()` so `prefers-reduced-motion: reduce` receives instant static states. |
| **Lenis** (`lenis`, install on branch) | Smooth editorial scroll synced to `ScrollTrigger.update` + `gsap.ticker` inside `MotionRoot.tsx`. | Disabled under `prefers-reduced-motion: reduce`; `data-lenis-prevent` on Leaflet (`/impact`), mobile nav drawer, modals, and scrollable panels. |
| **`@floating-ui/react`** (install on branch, replaces Tippy.js) | Accessible keyboard/focus-managed schematic callouts, Yoruba diacritic gloss popovers, and chart citation tooltips. | Full Escape-key & focus management; zero legacy Popper v2 dependencies. |
| **Anatomy Methodology** (0 KB runtime) | 60–120+ element, four-tone metallic/brass/glass cutaway hardware SVGs wired 1:1 to archive state & `content/` counts. | User selects final options (`A`–`F`) from `docs/design/2027-anatomy-options.html`. |
| **Diagram Design Methodology** (0 KB runtime) | `1px` hairline, shadow-free orthogonal SVG dynasty schematics and stepped era progressions. | Zero "Mermaid slop"; native `<button type="button">` overlays for full keyboard navigation. |
| **React Flow** (`@xyflow/react`, optional) | Dynamic-imported pan/zoom canvas on `/influence` *only if* user prefers pan/zoom over the orthogonal SVG patch-bay/schematic. | Route-isolated like Leaflet on `/impact`. |
| **Skipped** | `Anime.js` (duplicate motion runtime), `Tippy.js` (replaced by Floating UI), `Split.js` (IDE/SaaS aesthetic). | Explicitly excluded from public pages. |

---

## 4. Realistic Anatomy Options (User Selection Required)

Six realistic, deeply detailed (60–120+ SVG mechanical parts each) cutaway hardware instruments have been built for interactive review in `docs/design/2027-anatomy-options.html`:

- **Option A — Direct-Drive 1200 Studio Turntable** *(Home Hero & `/albums`)*: Brushed aluminum plinth, 36-pip strobe platter, rotating 12" vinyl, pivoting brass S-tonearm across all 6 eras, pitch slider, and amber strobe lamp.
- **Option B — Reel-to-Reel Master Deck & `resolveEmbed()` Relay** *(`/songs` & Persistent Player)*: Dual spinning 3-spoke reels, threaded magnetic tape, twin moving Analog VU meters, Consent Key latch, and 3-way copper knife-switch relay (`Spotify 180` → `YouTube 324` → `Takedown Notice`).
- **Option C — Brass Pin-Tumbler Verification Vault** *(`/songs` Confidence Ladder & `/about`)*: Cutaway brass/iron lock with steel coil springs, driver/key pins, shear line, and notched keys for `Lore`, `Documented`, and `Verified` (retracts bolt only when pins align at `Verified`).
- **Option D — Lagos Danfo & O2 Mechanical Split-Flap Dispatch Board** *(`/impact` & 2027 Horizon)*: Exposed brass drive gears, flipping Solari split-flap character plates (`BARIGA 6.53°N` → `THE O2 25·03·27`), and rolling `05003 KM` odometer.
- **Option E — Lagos Studio MPC-3000 & 6-Era Pad Matrix** *(`/eras` & `/snippets`)*: Cream/charcoal sloped chassis, amber dot-matrix LCD, 4 knurled rotary pots, proportional album/track faders, 6 depressing backlit pads (`01 UPSTART`–`06 LEGACY`), and cutaway rear capacitor bank.
- **Option F — YBNL Brass 1/4" TRS Studio Patch-Bay** *(`/influence`)*: Anodized 2U rack panel with chrome hex jacks, amber signal LEDs, and curved braided patch cables tracing real `content/influence/graph.json` routes (`Roots & EMPIRE` → `Olamide Bus` → `YBNL Roster & Producers`).

---

## 5. Complete Production Surface Inventory & Revamp Map

### A. Global Chrome & Runtime (`src/app/` & `src/components/chrome/`)
- `src/app/globals.css`: Carbon/Stone + Danfo/Oxide tokens, Lenis scroll styles, updated Driver.js popover monochrome theme, `prefers-reduced-motion` static rules.
- `src/app/layout.tsx` & `src/app/(site)/layout.tsx`: Retain `<SeasonalBanner />`, `<DisclaimerStrip />`, `<SiteHeader />`, `<PlayerDock />`, `<ArchiveExpeditionWidget />`, `<ContextualHints />`, `<SiteFooter />`.
- `src/components/MotionRoot.tsx` & `src/lib/motion.ts`: Mount Lenis (synced to `ScrollTrigger` under `no-preference`, disabled under `reduce`), plus unified ScrollTrigger monograph hooks.
- `src/components/chrome/SiteHeader.tsx`, `SiteFooter.tsx`, `Ticker.tsx`: Refined Carbon/Stone architectural rules, sticky `--ov-seasonal-banner-h` docking, accessible focus-trapped mobile drawer.
- `src/components/player/PlayerDock.tsx`: Upgraded chassis & transport controls aligned with Option B / Monograph framing, keeping `resolveEmbed()` & consent untouched.

### B. All 21 Public `(site)` Routes & Components
| Route(s) | 2027 Revamp Direction | Core Logic Preserved |
| --- | --- | --- |
| `/` (`src/app/(site)/page.tsx`) | Carbon/Stone 6-Act Studio Monograph (Hero + Gatefold preview + Selected Anatomy + Stepped Era Arc + Sound/Lingo broadsheet + O2 2027 horizon) | `getEras`, `getAlbums`, `getSongs`, `getSlang`, `OnThisDay`, `VisitorBadge` |
| `/eras`, `/eras/[era]` | Stepped progression strip + ScrollTrigger split-screen monograph + Option E Era Pad Matrix / `EraMoments` | `eraSchema`, `accents`, `momentAnchor`, `EraView`, `NextChapterCta` |
| `/albums`, `/albums/[slug]` | 16-Record Gatefold Spine Shelf + Card Grid switcher; detail page as Carbon/Stone Gatefold Liner + Tracklist + Key Bars | `albumSchema`, `Tracklist` player triggers, `chartPositions`, `RelatedAlbums`, `FavoriteButton` |
| `/songs` | Numbered broadsheet catalogue + Option B (`resolveEmbed()` Relay) / Option C (Verification Vault) expandable inspector | Search, era/type/status filters, `dedupeSongs`, persistent player dispatch |
| `/influence` | Option F (`YBNL TRS Patch-Bay`) + 1px Orthogonal SVG Dynasty Schematic (or optional React Flow) + live dossier | `getInfluenceGraph`, `signedYear` YBNL roster filter, moment deep links |
| `/impact` | Option D (`Split-Flap Dispatch Board`) + Leaflet map (`data-lenis-prevent`) + Danfo Transit Route board | `getImpactPlaces`, `ImpactMapCanvas`, `ImpactViewSwitcher` |
| `/slang` | Interactive Swiss-Foundry Yoruba Type Specimen + searchable lexicographical table | Full Yoruba diacritics, `songId`/`albumSlug` dossier links |
| `/snippets`, `/snippets/[id]` | Broadcast console + cassette/MPC anatomy + waveform audiograms + share-to-story trigger | `ShareSnippet`, `ShareToStory`, embed-only playback |
| `/media`, `/biography`, `/about`, `/changelog`, `/legal`, `/search`, `/saved`, `not-found.tsx` | Unified Carbon/Stone `PageHeader`, 1px editorial dividers, high-contrast prose & tables, full 390px responsiveness | `SearchView`, `SavedList`, `SaveOfflineButton`, `Prose`, legal takedown/disclaimer copy |
| `/fanzone`, `/fanzone/fans`, `/fanzone/fans/[handle]` | Monograph-styled Fan Zone cards, streak stamps, polls, comments, and playlists | `fanzone` feature flag, RLS Server Actions, `CommentBox`, `PollCard`, `StampBoard` |

### C. All 17 Open Graph & Dynamic Story Image Generators (`src/lib/og-*.tsx`, `src/app/**/opengraph-image.tsx`, `src/app/**/story/route.tsx`, `src/app/og/route.tsx`)
- Redesign `src/lib/og-default.tsx` (`renderDefaultOgImage`) and `src/lib/og-snippet.tsx` (`renderSnippetOgImage` + story card) to the **2027 Carbon Monograph** plate: `#0E0D0C` ground, `#F3EFE7` crisp ink typography (`Anton` + `Archivo` preserving Yoruba diacritics), `1px` hairline structural grid, `OV-2027` catalog index stamp, and `#E8A800` Danfo accent bar (plus mandatory fan-archive disclaimer line).
- Update section taglines/metadata across all 15 static `opengraph-image.tsx` files plus the 3 dynamic `[slug]` / `[era]` / `[handle]` OG generators (`/albums/[slug]/opengraph-image.tsx`, `/eras/[era]/opengraph-image.tsx`, `/fanzone/fans/[handle]/opengraph-image.tsx`) and `/snippets/[id]/opengraph-image.tsx` + `/snippets/[id]/story/route.tsx`.

### D. Product Tours & Contextual Field Notes (`src/lib/tours.ts`, `src/components/tours/`)
- Re-skin Driver.js popovers in `src/app/globals.css` to Carbon `#0E0D0C` / Stone `#F3EFE7` with `1px` borders and Danfo `#E8A800` step badges.
- Audit and update every CSS selector and step description in `src/lib/tours.ts`, `ArchiveExpeditionWidget.tsx`, and `ContextualHints.tsx` so tours point accurately to the revamped 2027 elements (`Gatefold Spine Shelf`, `Vinyl Hero`, `Anatomy Bench`, `Orthogonal Dynasty Map`, `Yoruba Type Specimen`, `Split-Flap Dispatch`), and ensure `ArchiveExpeditionWidget` stays unobtrusive on `390px` mobile.

---

## 6. Phased Execution Plan (Once User Approves Options on New Branch)

1. **Milestone 1 — Branch & Foundation**: Create `feat/2027-studio-monograph` from `main`; install `lenis` and `@floating-ui/react` (plus `@xyflow/react` if selected); update `src/app/globals.css`, `MotionRoot.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`, and shared UI primitives (`PageHeader`, `DoorCard`, `SectionLabel`).
2. **Milestone 2 — Realistic Anatomy Modules**: Build the user-selected Anatomy components (`A`–`F`) in `src/components/anatomy/` with full `jsx-a11y`, keyboard controls, Floating UI callouts, and GSAP `matchMedia()` reduced-motion states.
3. **Milestone 3 — Core Editorial & Discovery Pages**: Revamp `/`, `/eras`, `/eras/[era]`, `/albums`, `/albums/[slug]`, and `/songs` (plus `PlayerDock`).
4. **Milestone 4 — Network, Map, Lexicon & Supporting Pages**: Revamp `/influence`, `/impact`, `/slang`, `/snippets`, `/snippets/[id]`, `/media`, `/biography`, `/about`, `/changelog`, `/legal`, `/search`, `/saved`, `/fanzone/*`, and `not-found.tsx`.
5. **Milestone 5 — All 17 OG Generators & Driver.js Product Tours**: Upgrade `og-default.tsx`, `og-snippet.tsx`, dynamic `[slug]`/`[era]`/`[handle]` OG images, story cards, `src/lib/tours.ts`, and `ArchiveExpeditionWidget.tsx`.
6. **Milestone 6 — Full Accessibility, Mobile (`390px`), & Build Audit**: Verify `npx tsc --noEmit`, `npm run lint` (`eslint-plugin-jsx-a11y` strict pass), `npm run check:embed-ids`, `npm run build`, and browser/Playwright checks across desktop, `390px` mobile, and `prefers-reduced-motion: reduce`.
