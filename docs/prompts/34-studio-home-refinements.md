# Prompt 34 — Studio Home Refinements (screenshot comments + review fix)

Date: 2026-12-24
Branch: `feat/studio-2027-home`

## 1. Goal
Apply the user's annotated screenshot comments to `/` (the `StudioMonograph` home variant), fix one review finding, and move the tour button.

## 2. Skills read / to read
- `anatomy` skill: rebuild the three isometric figures in "How the archive works".
- `gsap-scrolltrigger-storytelling`: stacked era cards.
- `accessible-animation` + `docs/ACCESSIBILITY.md`: reduced-motion states for the auto shelf and the card stack.

## 3. Code inspected
- `src/components/home/StudioMonograph.tsx`: hero (≈L651), stats strip (≈L802), shelf (≈L835), anatomy stage + unit controls + readout (≈L998–1870), six-steps strip + era plates with ScrollTrigger (≈L1874–2030, effect ≈L439), dynasty + songs/lingo (≈L2031–2440), O2 finale (≈L2444).
- `src/components/tours/ArchiveExpeditionWidget.tsx` (tour button, `positionClass`), `src/lib/tours.ts` (home tour uses `data-tour` selectors and skips the ones that are missing).
- Old landing copy in `src/components/HomeMonograph.tsx` ("Bariga to the Empire", the blurb, "Read the 6 eras" / "Browse 16 releases").

## 4. Changes by section
1. **Hero.** `min-h-[90svh]`, content vertically centred, stats strip pinned to the bottom of that height. Bring back from the old hero: the line "Bariga to the Empire" under OLAMIDÉ, the old blurb ("How Olamide Adedeji took Yoruba street rap from Coded Tunes sessions in Bariga to {n} releases, the YBNL dynasty, and headline arenas worldwide."), and the two CTAs "Read the {n} eras" → `/eras` and "Browse {n} releases" → `/albums`. The era picker stays.
2. **Shelf.** Auto-advance the selected spine every ~4s, wrapping from the last spine to the first without stopping. Pause on hover, on focus inside the shelf, when the tab is hidden, and when the shelf is off-screen. Add a Pause/Play button (WCAG 2.2.2). Never auto-advance under `prefers-reduced-motion`. A manual click resets the timer.
3. **How the archive works.** Use the `anatomy` skill to redraw all three figures as crafted isometric objects: correct painter's order, four-tone shading, real parts, and labels that read clearly at the stage size. Each figure must say one thing at a glance:
   - 01 *Where the music plays from*: a source switch/rack with Spotify → YouTube → Audiomack plugs. Removing a source visibly pulls its plug and the signal reroutes to the next one. A "no audio stored here" empty drawer.
   - 02 *The six eras, by volume*: six cartridges whose heights match the track counts, with the selected one lifted.
   - 03 *How sure are we?*: a three-tray sorter (verified / documented / lore) filled in proportion to the counts.
   Keep the GSAP `matchMedia` transitions and the reduced-motion state that jumps straight to the end. "Pull apart" stays.
   **Review fix:** the source states are a demonstration, not real playback. Badges read "DEMO · …", the readout says "In this demo, songs play from: …", and the SVG `aria-label` starts with "Demonstration:". There's a small note: "This is a demo of how the player picks a source. Nothing is playing."
4. **Six steps.** Enhance the strip: each step shows its years, title, release and track counts, and a track-volume bar. The active step (synced to scroll) is raised with a paste shadow, and the ladder rises left to right. Hover and focus states are clear. On mobile it becomes a horizontal snap row.
5. **Era by era.** Replace the long list with stacked cards. On `lg` and up, each card is `sticky` with `top` = 6rem + index × 1.25rem, so cards pile up with small offsets as you scroll. Earlier cards scale to 0.94–0.98 and dim through a scrubbed ScrollTrigger, so scrolling back up unstacks them. This is the existing `pin-scroll` behaviour, CSS sticky plus scrub. The left sticky column stays as it is. Under reduced motion and below `lg` there's no scale or dim; it's a plain list. Card refinements: a tighter grid, a bigger cover, the quote under the body text, and the album titles as chips.
6. **YBNL family tree.** Shrink it down. Drop the full orthogonal SVG on home and keep a compact version: the anchor card (Olamide) plus four short columns (Roots / Olamide / YBNL roster / Peers) as linked name chips with each one's signing year, the filter tabs, and the selected-artist panel with its connections. Add the CTA "Full influence map →" `/influence` and "Impact map →" `/impact`.
7. **Latest songs / Street lingo.** Songs: numbered rows with title, artists, year and type tag, and a hover state, plus an "All songs" link. The `n/total verified` footer stays. Lingo: a bigger term, the phonetic and literal meaning on one line, auto-advance off, and Prev/Next with a "3 / 8" counter. Both cards share the same height and paste shadow.
8. **O2 finale.** A tighter layout: the big date and a live d/h/m countdown (reusing the existing snapshot), a single "Route map" CTA to `/impact`, and the link row trimmed to Eras · Albums · Songs · Media. The route line renders as one dashed rule with the two endpoints.
9. **Tour button** (`ArchiveExpeditionWidget`). Move it to the bottom-left. In its minimized state it's icon-only, and it expands to show "Page Tour 0/6" on hover and focus-visible (width transition; no motion under reduced-motion). The open panel also anchors bottom-left.
10. **Tour targets.** Add `data-tour` attributes to the new home sections (`discography-shelf`, `six-eras`, `sound-and-lingo`, `o2-countdown`, `turntable-anatomy` on the anatomy stage) so the home tour has steps again.

## 5. Files
- `src/components/home/StudioMonograph.tsx` (most of it)
- `src/components/tours/ArchiveExpeditionWidget.tsx`
- `src/lib/studio-monograph.ts` only if a new field is needed (e.g. era album titles, already present)

## 6. Constraints
No new deps. Embeds only. Only the five motion behaviours; every animated thing has a reduced-motion state. The disclaimer stays. Responsive down to 375px. The lab variant inherits the changes (shared component), and its top rail stays.

## 7. Security
Presentational only; no data writes, Supabase or env changes.

## 8. Acceptance
- The hero fills ~90% of the viewport and shows the restored headline, blurb and CTAs.
- The shelf cycles 16 → 1 endlessly, pauses on hover/focus/button, and is static under reduced motion.
- The three figures are redrawn and each states its point. The relay is clearly labelled as a demo.
- The era cards stack on scroll down and unstack on scroll up (desktop). Mobile and reduced motion get a plain list.
- The family tree is compact and links to `/influence` and `/impact`.
- The tour button is bottom-left, icon-only until hovered or focused.
- `tsc`, `lint` and `build` pass.

## 9. Manual test
1. `npm run dev`, open `/` at 1440px. Check the hero height and copy.
2. Watch the shelf cycle past spine 16 back to 01. Hover it to pause and click Pause.
3. Under "How the archive works", step through 01/02/03, the source buttons and "Pull apart". Check the "Demo" labelling.
4. Scroll through Era by era, then scroll back up. The cards should stack and then unstack.
5. Check the family tree filters and links.
6. Hover the tour button at bottom-left, then start the page tour.
7. Turn on reduced motion in the OS: no auto shelf, no card scaling.
8. At 375px: no horizontal scroll.

## 10. Added during build (2026-12-24)
**Touch / mobile (user request):** every hover behaviour has a touch alternative.
- Shelf: below `lg` it is a swipeable snap strip of covers with dots. Auto-advance scrolls only the strip, never the page. A touch holds it for 8s. Swiping selects the centred record. A Pause/Play button sits in the header (WCAG 2.2.2).
- Six steps: a horizontal snap row below `lg`.
- Era cards: the sticky stack runs only on `lg`. Below that, each card has a one-shot paste-up reveal; none under reduced motion.
- Lingo: swipe left/right on the term card, plus 44px Prev/Next.
- Family tree: on phones the connection list shows 6 with a "Show all" toggle.
- Tour button: icon-only, expands on hover or keyboard focus; a tap opens the panel. Bottom-left with the safe-area inset, lifted above the full-width player dock on phones.
- All new tap targets are at least 44px (`min-h-11`).

**Figure 01 truth fix:** the old demo had a "consent lock", but the site has no consent gate, so it was removed. The real precedence in `EmbedFrame` is Spotify → Apple Music → YouTube → Audiomack, with a takedown notice when every ID is blocked (`resolveEmbed`). The figure is a four-slot source rack in that order, and each source can be taken down on its own. `appleMusicCount` was added to the metrics, and playable/backup counts now include Apple Music IDs.

**Figures:** built with the anatomy kit, copied to `src/components/iso/` (`iso-kit.ts`, `draw.tsx`, `iso.css` with an OlamideVerse paper/ink + Danfo theme). Motion is CSS transforms on pre-built groups and goes still under reduced motion. The GSAP anatomy effect was removed.
