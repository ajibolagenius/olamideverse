# Prompt 37: Site-wide revamp to the landing-page standard (batched)

Date: 2026-12-24
Branch: `feat/studio-2027-home` (or a new `feat/studio-revamp-pages` cut from it once PR #1 merges)

## 1. Goal
The new home page (`StudioMonograph`) and the chrome from prompt 36 are now the reference. Bring every other public page, every Open Graph image and the shared components up to the same standard:
- Carbon/stone/spot palette (`#0E0D0C`, `#F3EFE7`, `#E8A800`).
- Anton display type, with mono kickers and numerals.
- 1–2px rules instead of 6px borders.
- Paste shadows only on primary actions.
- Play buttons wherever a song can play.
- A designed touch layout and reduced-motion state for every motion.

The work ships in batches. Each batch ends with tsc, lint and build, browser checks at 390 and 1440, and a short report. You review it before the next batch starts.

## 2. Skills
`tailwindcss`, `emil-design-eng`, `gsap-web` / `gsap-scrolltrigger-storytelling` (only the five named behaviours), `accessibility-audit` + `docs/ACCESSIBILITY.md`, `seo-aeo-best-practices` (OG + metadata), `anatomy` (only where a figure replaces a diagram), `playwright-cli` / `drive.mjs` for checks.

## 3. Code inspected
- **Pages:** 20 public routes under `src/app/(site)/`. 18 have their own `opengraph-image.tsx`, plus `src/app/og/route.tsx` and `snippets/[id]/story/route.tsx`. The OG images share `src/lib/og-default.tsx`, `og-snippet.tsx` and `og-fonts.ts`.
- **Page templates:** most pages use `ui/PageHeader`, `PosterHero`, `SectionLabel`, `DoorCard`, `TornEdge` and `AdirePattern`, which is the old paste-up look with heavy borders.
- **Home:** the home page hard-codes its studio palette inline (184 hex uses in `StudioMonograph.tsx`), and `PlayButton` is local to that file.
- **Old home:** `HomeMonograph.tsx`, `chrome/Ticker.tsx` and `chrome/DisclaimerStrip.tsx` are no longer used.

## 4. Batches

### Batch 0: Foundation (no visible page changes)
- Add the studio colours to `globals.css` `@theme` as `carbon`, `stone` and `spot` (plus `spot-ink`). The home page then uses the tokens instead of hex values. The output must look identical.
- Pull out shared pieces into `src/components/studio/`:
  - `PlayButton`, moved out of StudioMonograph.
  - `StudioHero`: kicker, Anton title with a spot second line, blurb, CTAs and an optional stat row. It replaces `PageHeader` and `PosterHero`.
  - `StudioSection`: a numbered mono kicker, a title and a hairline rule.
  - `StudioCard`: a hairline card with an optional paste shadow.
  - `StatRow`.
- Remove dead code: `HomeMonograph`, `Ticker`, `DisclaimerStrip`, and any other component nothing imports (each checked with grep first).

### Batch 1: Eras
- `/eras` and `/eras/[era]`: the era hero uses the era accent as its spot colour.
- Stacked chapter cards follow the home pattern.
- Each era gets a Play button for its signature track.
- `CareerSpine`, `EraCard`, `EraMoments`, `NextChapterCta`, `PullQuote`.

### Batch 2: Discography
- `/albums`: the shelf pattern from home on top, then a filterable grid (`AlbumCard`, `AlbumGrid`, `VinylCrate`, `FilterChips`).
- `/albums/[slug]`: sleeve-and-disc hero, then `Tracklist` with a Play button on every row that has an embed. After that come the story (`Prose`), key bars and `RelatedAlbums`.

### Batch 3: Songs, lingo, snippets
- `/songs` (`SongCatalog`): a dense list with type/status chips and Play buttons, plus a mobile card layout.
- `/slang` (`SlangGrid`): the lingo-card style from home, with "Hear it in…".
- `/snippets` and `/snippets/[id]` (`SnippetGrid`, `ShareSnippet`, `AudiogramCard`, `ShareToStory`).

### Batch 4: Media, influence, impact
- `/media` (`MediaGrid`, embeds).
- `/influence`: the compact dynasty grid from home as its overview, then the full graph (`InfluenceGraph`, `InfluenceFlowCanvas`, `LineageBlueprint`, the view switcher).
- `/impact`: the route-map styling from the O2 finale (`ImpactMap`, `DanfoTransitMap`, the view switcher).
- The Leaflet tiles stay as they are; only the controls are restyled.

### Batch 5: Reading and utility pages
- `/biography`, `/about`, `/changelog` and `/legal` move to an editorial reading layout: a narrow measure, mono side notes and a hairline table of contents.
- `/search` (`SearchView`), `/saved` (`SavedList`).
- `EmptyState`, `not-found`, `Breadcrumb`, `Pagination`, `Modal`, `AppUpdateNotice`, `OnThisDay`, `RelatedArchive`.

### Batch 6: Fan Zone (behind its flag)
- `/fanzone`, `/fanzone/fans` and `/fanzone/fans/[handle]`, plus the components in `src/components/fanzone/`.
- This is visual only: no change to Server Actions or RLS.

### Batch 7: Open Graph images
- One template set built on `og-default.tsx`: a carbon background, the Anton title with a spot second line, a mono kicker, the cover or era accent where there is one, the wordmark and the disclaimer line.
- Three layouts:
  - Default (site and index pages).
  - Record (album, era and snippet pages, with cover art).
  - Profile (a fan's page).
- The snippet story route keeps its 9:16 format and gets the new look.
- Every image stays 1200×630, and the text fits at its longest title.
- Checked by rendering each image URL and reading the PNG.

### Batch 8: Sweep
- An accessibility and reduced-motion pass on every page: focus order, 44px targets, contrast with spot on stone.
- Metadata check on every page.
- Remove leftover old tokens and utilities that nothing uses any more.
- Update `docs/VISUAL-IDENTITY.md` to describe the studio system.

## 5. Out of scope
- The admin console and the `/lab` prototypes.
- Content changes, data and schema, and Supabase.
- New features beyond adding Play buttons where an embed already exists.

## 6. Constraints
- Embeds only.
- The disclaimer stays on every page.
- Only the five motion behaviours, each with a reduced-motion state.
- No new dependencies.
- Yoruba diacritics stay intact, including in the OG fonts.
- Pages keep their URLs, `data-tour` selectors and structured data.

## 7. Security
Presentational work only. Fan Zone stays behind `flags.fanzone`, and no Server Action or secret is touched.

## 8. Acceptance (per batch)
- The batch's pages use the studio components and tokens, with no paste-up leftovers.
- No horizontal overflow at 390, and the layout is correct at 1440.
- The console is clean.
- tsc, lint and build pass.
- A report with the test steps.

## 9. Manual test (per batch)
Open each changed route at 390 and 1440. Play a track where there's a button. Scroll with reduced motion on. Tab through the page. For batch 7, open `/<route>/opengraph-image` for each route.
