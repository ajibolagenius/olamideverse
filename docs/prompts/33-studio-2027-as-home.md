# Prompt 33 — Studio 2027 Monograph as the Home Page (alternate branch)

Date: 2026-12-24
Branch: new `feat/studio-2027-home`, cut from `feat/2027-studio-monograph` (that branch stays untouched)

## 1. Goal
Ship an alternate home page: `/` renders the `/lab/studio-2027` (Prototype 09) monograph inside the real site chrome (site header, footer, disclaimer, player dock). Keep the current landing design on `feat/2027-studio-monograph` so the two can be compared.

## 2. Inspected
- `src/app/lab/studio-2027/page.tsx`: server data builder (eras, albums, embed metrics, tiers, dynasty graph, latest songs, slang, stats).
- `src/components/lab/Studio2027Prototype.tsx` (2,492 lines, client, GSAP): has its own lab top rail (Lab back link, “PROTOTYPE 09” label, anchor nav, Danfo/Oxide switcher, O2 countdown).
- `src/app/lab/layout.tsx` (lab chrome), `src/app/(site)/page.tsx` (current HomeMonograph landing).

## 3. Decisions
- **No forking the 2.5k-line component.** Move it to `src/components/home/StudioMonograph.tsx` (the lab page imports it from there) and move the data builder into `src/lib/studio-monograph.ts` (`getStudioMonographProps()`), used by both `/` and `/lab/studio-2027`.
- Add one prop `variant: "lab" | "home"`. `home` hides the lab top rail (the site header replaces it), drops the Danfo/Oxide switcher (fixed to Danfo, matching the site's P3 Danfo token), and swaps lab-flavoured copy.
- `(site)/page.tsx` becomes: fetch props → `<StudioMonograph variant="home" … />`, keep `revalidate = 3600`. To match the prototype exactly, `OnThisDay` is not on home in this branch.
- `HomeMonograph` and its home-only children stay in the tree (unused on this branch) so merging back is trivial.

## 4. Copy changes (home variant only)
| Prototype | Home |
|---|---|
| `2027 FLAGSHIP STUDY` · `RECORD MONOGRAPH × TRUTH-FIRST ANATOMY` | `THE ARCHIVE` · `ERA BY ERA, RECORD BY RECORD` |
| Hero blurb “Uniting physical record materiality with data-bound systems anatomy…” | “Sixteen releases, six eras, one kid from Bariga. Pick an era to pull its sleeve, open the shelf, and see how every claim here is checked.” |
| `ACT III · TRUTH-FIRST SYSTEMS ANATOMY` heading | `HOW THE ARCHIVE WORKS` |
| Finale link `Lab Index` → `/lab` | `Media` → `/media` |
| Any “Prototype / Lab / presentation lab / isolated prototype space” footer line | removed (site footer covers it) |
Numbers stay data-bound; no hardcoded counts.

## 5. Files
- move: `src/components/lab/Studio2027Prototype.tsx` → `src/components/home/StudioMonograph.tsx` (+ `variant` prop)
- new: `src/lib/studio-monograph.ts`
- edit: `src/app/lab/studio-2027/page.tsx`, `src/app/(site)/page.tsx`, page metadata for `/`

## 6. Requirements / constraints
- Site disclaimer remains (comes from `(site)/layout.tsx`).
- Embeds only; no new deps; existing GSAP behaviours keep their reduced-motion states.
- Responsive down to 375px as the prototype already is; no restyle beyond copy.

## 7. Security
Content-only reads via `src/lib/content.ts`; no Supabase, no secrets, no new env vars.

## 8. Acceptance
- `/` shows site header → Studio monograph hero (no lab rail) → shelf → anatomy → eras → dynasty → ledger/lingo → O2 finale → site footer.
- `/lab/studio-2027` still renders identical to before (lab variant).
- No “Prototype”/“Lab” wording on `/`.

## 9. Checks
`npx tsc --noEmit`, `npm run lint`, `npm run build`.

## 10. Manual test
1. `git checkout feat/studio-2027-home && npm run dev`
2. Open `/` — confirm acceptance order above; click era tabs, spine shelf, anatomy units, dynasty filters.
3. Toggle OS reduced motion; reload; no scroll animations.
4. Open `/lab/studio-2027` — lab rail + Danfo/Oxide switcher still present.
5. Resize to 375px — no horizontal scroll.

## 11. Follow-up: copy cleanup (requested 2026-12-24)
Removed the generated-sounding labels across the whole component, so `/lab/studio-2027` changes too: "ACT I–V" prefixes, "UNIT 0x", `resolveEmbed()` / `src/lib/embeds.ts` / `graph.json` shown as visible text, "truth-first systems anatomy", "orthogonal dynasty schematic", "gatefold / pressings / crate / foundry / specimen", "exploded layers", the `—[label]→` notation and the jargon in aria-labels. Replaced them with plain archive copy (e.g. "Where the music plays from", "How sure are we?", "The YBNL family tree", "Street Lingo"). Kept the data, the numbers and the behaviour.
