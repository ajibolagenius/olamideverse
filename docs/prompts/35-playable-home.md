# Prompt 35 — Make the home page playable (+ install nudge)

Date: 2026-12-24
Branch: `feat/studio-2027-home`

## 1. Goal
The home page talks about music but plays none. Add one-tap listening at the four places a reader meets a song: the hero sleeve, the shelf, the era cards and Street Lingo. Everything goes through the existing `PlayerDock` (embeds only). Also, optionally (part B), turn the static install strip into a polite, occasional nudge.

## 2. Skills / docs
`emil-design-eng` (button feel, press states), `accessibility-audit` + `docs/ACCESSIBILITY.md` (live region, focus), `gsap-web` only if needed (prefer CSS).

## 3. Code inspected
- `src/components/player/PlayerDock.tsx`: `usePlayer().play(track: PlayerTrack)`, `resolveEmbed`, dock on the right (full-width on phones).
- `feat/2027-studio-monograph:src/app/(site)/page.tsx`: the old landing's `toPlayerTrack()` and its per-era "verified + has embed" sample-song picker; slang's `songId` → carrier track.
- `src/lib/content-schema.ts`: slang `songId` / `songTitle`; album `tracklist`; song embed IDs.
- `src/lib/studio-monograph.ts`: the home data builder (extended here).
- `src/components/InstallPrompt.tsx`: waits for `beforeinstallprompt`; "Not now" is stored per session; it renders as a strip above the footer.

## 4. Part A — Playable
**Data** (`studio-monograph.ts`, server): add a `PlayerTrack | null` to each item, built with the same `toPlayerTrack` / `hasAnyEmbed` rules as the old page:
- `era.cue`: the era's best verified song with an embed (Spotify/YouTube first); otherwise any song with an embed; otherwise null.
- `album.cue`: the first tracklist song that resolves to a catalogue song with an embed; otherwise null.
- `slang.cue`: the slang's `songId` song if it has an embed.
Only IDs and titles are passed; nothing is hosted.

**UI** (`StudioMonograph.tsx`), one shared `PlayButton` (Phosphor `Play`, ≥44px, the label names the song, e.g. "▶ Play Bobo"):
- Hero sleeve card: "Play {era cue}" next to "Sleeve".
- Shelf: in the open record panel (desktop) and on each phone card. Pressing it also pauses the shelf auto-advance so the record you're hearing stays put.
- Era cards: "Play {cue}" beside "Read {era}" (fits the compact phone card).
- Street Lingo: "Hear it in {songTitle}" under the meaning.
- When a cue is null the button isn't rendered (no dead buttons).
- Now-playing state: the button for the current track shows "Playing" with an equaliser glyph (CSS bars, static under reduced motion). `usePlayer().track` drives it.
- Phones: the dock is full-width at the bottom, so the tour button and the shelf/lingo controls must never sit under it. The tour button already lifts while a track is mounted (verified).

## 5. Part B — Install nudge (optional, say if you want it)
Not truly random, but occasional and earned, so it never nags:
- Keep catching `beforeinstallprompt`. Show a small bottom toast (left-aligned, above the tour button; on phones above the dock) instead of the footer strip, only after real engagement: the 2nd page view in a session, or ≥45s on a page, or right after the first Play. A random 0–20s jitter is added so it doesn't feel scripted.
- "Not now" sets `localStorage` `ov-install-snooze` = now + 3 days. It's shown at most 3 times in total, never in standalone mode, and never again after `appinstalled`.
- iOS Safari never fires the event, so on iOS show the same toast with "Share → Add to Home Screen" steps instead of an Install button.
- The footer strip stays as the always-available entry point. The toast slides in (paste-up), and a reduced-motion user gets a plain fade.

## 6. Files
`src/lib/studio-monograph.ts`, `src/components/home/StudioMonograph.tsx`, (B) `src/components/InstallPrompt.tsx`, plus maybe one tiny CSS block in `globals.css`.

## 7. Security
Embed IDs only; still validated by the existing `safe*` helpers in `EmbedFrame`. No new env vars, no Supabase.

## 8. Acceptance
- Every Play button opens the dock with that song; a song without an embed shows no button.
- The current track's button reads "Playing".
- No overlap with the dock on 390px.
- (B) The toast appears at most once per 3 days and 3 times in total, and never when installed.
- tsc, lint and build pass.

## 9. Manual test
1. `/`: tap Play in the hero, then on a shelf record (the shelf stops turning), an era card and a lingo term. The dock should switch songs each time.
2. At 390px: the dock covers nothing important; the tour button sits above it.
3. (B) In Chrome on Android/desktop, browse two pages. The toast appears; tap "Not now" and reload, and it stays hidden. On iOS Safari the toast shows the Add to Home Screen steps.
