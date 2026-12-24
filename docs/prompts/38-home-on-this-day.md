# 38 — "On this day" returns to the home page

## Goal
Bring the anniversary feature back to the home page (it was unused and removed in prompt 37 Batch 8), redesigned to the Studio 2027 standard: modern and creative, not a plain card.

## Read / inspected
- `src/lib/anniversaries.ts`: `buildAnniversaries(albums, eras)` parses day-precision album release dates and era moments; `getOnThisDay` returns today / nearest / none.
- Old `OnThisDay.tsx` (git `HEAD~1`): a paste-up card, never mounted.
- `src/app/(site)/page.tsx` (ISR `revalidate = 3600`), `src/lib/studio-monograph.ts`, `src/components/home/StudioMonograph.tsx` (sections: hero → shelf `#s27-shelf` → anatomy → eras …), `src/components/studio/StudioSection.tsx`.

## Design: "The archive calendar"
A paper section placed right after the shelf, built with `StudioSection` (kicker "On this day", title by state).

1. **Feature date (left):** a big calendar date. Day number in Anton (~clamp 6–10rem), the month in mono, both on a spot-yellow block.
   - **Today:** each anniversary gets "N years ago today" plus its title, body and a link.
   - **No match today:** the next upcoming anniversary, with "In N days" and "{N} years on {date}".
2. **Year ruler (full width):** a horizontal strip of 12 month columns with tick rules.
   - Every anniversary is a small square marker placed by day of year: album markers are ink, moment markers are outlined. Each marker is a link with an `aria-label` (title + date) and a focus ring. On hover/focus a small label shows.
   - A spot-yellow "today" line with a "Today" tag.
   - On mobile the ruler scrolls horizontally inside its own container (`overflow-x-auto`), so the page itself doesn't scroll sideways. Markers keep a 44px hit area.
3. **Coming up (right):** the next 3 upcoming anniversaries as rows: date, title, type, "in N days".

There is no new motion. The today line uses the existing reduced-motion-safe CSS. It is a server component with no JS.

## Decisions / assumptions
- "Today" is computed on the server at render time. ISR is hourly, so the date can be up to an hour stale around midnight, and the server's timezone (UTC) is used. That's acceptable for a fan archive; noted with a `ponytail:` comment.
- Add one helper `getUpcoming(anniversaries, today, n)` in `anniversaries.ts` (sorted by days until, wraps the year). Keep `getOnThisDay` for the today case.
- The data is passed as props from `getStudioMonographProps()` (anniversaries list + today ISO), so `/lab/studio-2027` gets it too.
- If there are zero anniversaries, the section isn't rendered.

## Files
- `src/lib/anniversaries.ts` (add `getUpcoming`, `dayOfYear` export)
- `src/lib/studio-monograph.ts` (add `anniversaries`)
- `src/components/home/OnThisDay.tsx` (new)
- `src/components/home/StudioMonograph.tsx` (mount after the shelf)

## Security
Read-only content from `content/`. No Supabase, no secrets, no user input.

## Acceptance
- The section renders on `/` after the shelf, in both the today and upcoming states.
- Every marker is keyboard-focusable and labelled. There is no horizontal page overflow at 390px.
- The disclaimer is unchanged. `tsc`, `lint` and `build` pass.

## Checks
`npx tsc --noEmit`, `npm run lint`, `npm run build`.

## Manual test
1. `npm run dev` and open `/`. Scroll past the shelf and you should see the date block, the year ruler and the coming-up rows.
2. Tab through the ruler markers. Each one shows its label and opens its album or era moment.
3. Resize to 390px. The ruler scrolls inside its strip and the page doesn't scroll sideways.
4. To see the today state, temporarily set the date in `getStudioMonographProps` to a known release date (e.g. an album's `released`).
