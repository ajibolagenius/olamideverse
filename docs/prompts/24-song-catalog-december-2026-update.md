# 24 — Song catalogue update (December 2026)

Date: 10 December 2026

Requested work: "Let's update the song catalogs, there are new songs and features for Olamide based on what we have at present"
Status: approved and implemented locally (10 December 2026).

## Goal and scope

Update `content/songs/catalog.json` with confirmed missing Legacy-era
(2024–10 Dec 2026) Olamide guest features (5 new late-2026 features since the
6 Nov 2026 pass plus 5 confirmed missing 2024–2025 Legacy-era features), fix the
release year and citation on `feature--ara-600m-2025`, clarify the vault
re-release note on `feature--ibadi-2026`, and backfill verified
`spotifyTrackId` values onto 16 existing 2024–2026 catalogue rows. Mirror the
user-visible catalogue update in `src/lib/changelog.ts` and `CHANGELOG.md`.

Content-only change. No schema, UI, route, dependency, or Supabase CMS changes
are needed (songs live exclusively in `content/songs/catalog.json` and album MDX
files).

## Skills and code inspected

- `AGENTS.md` — content boundaries, approval workflow, embeds-only rule,
  stable IDs, and required checks.
- `docs/CONTENT-TRIGGERS.md` — Songs catalogue rules and embed-fill promotion
  ladder.
- `docs/prompts/04-recent-release-catalogue-update.md` and
  `docs/prompts/23-time-and-space-release-day.md` — prior catalogue update
  patterns and *Time and Space* release-day state.
- `src/lib/content-schema.ts` and `src/lib/content.ts` — `catalogSongSchema`,
  `songCatalogFileSchema`, `deriveAlbumTracks`, `dedupeSongs`, and duplicate-ID
  checks in `getSongs()`.
- `src/lib/security/urls.ts` and `scripts/check-embed-ids.mjs` — embed ID
  validators.
- `scripts/spotify/verify-spotify-ids.mjs` — Spotify track verification trust
  boundary.
- `content/songs/catalog.json` (currently 481 explicit entries, 36
  `alsoSingles`) and `content/albums/time-and-space.mdx` (already holds all 10
  *Time and Space* tracks, with `time-and-space--burukutu` in `alsoSingles`).
- `src/lib/changelog.ts` and `CHANGELOG.md` — public and repo changelog feeds.

## Verified research findings (10 December 2026)

Verified against the Spotify Web API for Olamide (`4ovtyvs7j1jSmwhkBGHqSr`)
on 10 December 2026 and cross-checked with the iTunes Nigeria Search API and
music press coverage.

### A. Add 10 verified `feature` entries (`era: "legacy"`, `type: "feature"`, `status: "verified"`)

| ID | Title | Year | Artists | Spotify Track ID | Release context |
|---|---|---|---|---|---|
| `feature--wise-2-0-2024` | Wise 2.0 | 2024 | Rybeena | `7b7YG99FojhodKFfPKWWw3` | Rybeena & Olamide — single released 24 May 2024 via Dapper Music & Entertainment. |
| `feature--tingrado-2024` | Tingrado | 2024 | Gimba | `7MK10tIFcj1MMIaBDQWZhV` | Gimba featuring Olamide — lead single released 21 September 2024 ahead of the Amince Da Tsari EP (1789 / UnitedMasters); produced by Oddwave & Twitchpapiii. |
| `feature--one-by-one-2024` | One by One | 2024 | Ladé | `4quUrNcrSSzgsAP7ZbFnMl` | Ladé featuring Olamide — single released 16 November 2024 via REPUBLIC54 (also on MORPH). |
| `feature--contraband-2025` | Contraband | 2025 | BOJ | `2DWqdwPXmq8KM4jtfOWYBW` | BOJ featuring Olamide — released 14 November 2025 as a double single and on Duplicity (5 December 2025, MOVES Recordings); produced by BlaiseBeatz. |
| `feature--level-up-2025` | Level Up | 2025 | Young Jonn | `0puZ9jsTXM1fTlo16lNh2n` | Young Jonn & Olamide — released 28 November 2025 on Blue Disco (Chocolate City / Warner Music Africa); produced by Larry Lanes. |
| `feature--ijo-alhaji-2026` | Ijo Alhaji | 2026 | Pasuma | `5DsX1UluuVjwT0KOpjOfnS` | Pasuma & Olamide — released 5 November 2026 on FUJI AFRO (Wasbar Records / EMPIRE); produced by Ezkiss. |
| `feature--welcome-to-lagos-2026` | Welcome To Lagos | 2026 | Patoranking | `6q9AMhh5M1SiCCvrh94YVh` | Patoranking & Olamide — single released 10 November 2026 via Amari Musiq; produced by C-Tea Beat. |
| `feature--together-2026` | Together | 2026 | Simi | `6WvGvQv1wh2S1N4nABtsvL` | Simi featuring Olamide — single released 27 November 2026 via Studio Brat; produced by Niphkeys. Their first official collaboration. |
| `feature--fuji-convoy-remix-2026` | Fuji Convoy (Remix) | 2026 | LYRXX | `5WgxLmxBRtkhTXyHKy56of` | LYRXX & Olamide — single released 3 December 2026 via 118 Ent. LTD / EMPIRE. |
| `feature--my-dear-2026` | My Dear | 2026 | FirstKlaz | `6Vg33JoRbIDF7BneMZ1Vhn` | FirstKlaz featuring Olamide — single released 4 December 2026 via Chocolate City Music. |

### B. Correct / clarify 2 existing rows (IDs preserved)

- `feature--ara-600m-2025`:
  - `year`: `2025` -> `2026` (placed alphabetically in the 2026 section before `Come Kulosa`).
  - `note`: `"Bella Shmurda featuring Olamide — single released 23 April 2026; produced by Eskeez."`
  - `source`: `"Spotify"`
  - `sourceUrl`: `"https://open.spotify.com/track/7oHYgZelWF1QOTCtR75rnj"`
  - Preserve `youtubeId: "q5Q6hsmDVoU"` and `spotifyTrackId: "7oHYgZelWF1QOTCtR75rnj"`.
- `feature--ibadi-2026`:
  - Keep `id`, `year: 2026`, `status: "documented"`, `artists: "DJ Kamol"`.
  - Clarify `note`: `"2026 DSP vault release on Lace's The Lost Tape (4 September 2026, NGwide Media) of the 2014 DJ Kamol cut featuring Olamide, Lace & Slyde."`

### C. Backfill `spotifyTrackId` onto 16 existing 2024–2026 rows

| Catalog ID | Existing Title | `spotifyTrackId` |
|---|---|---|
| `freestyle--5am-in-ojo-2024` | 5am in Ojo | `4czmIR4NZXlwq8LABaetrc` |
| `feature--guest--commona-2024` | Commona | `2GPd0PBfUL3vHwh38jHML7` |
| `feature--guest--jegede-2024` | Jegede | `53TyHxhimew2NYblNSoBuw` |
| `feature--guest--one-day-2024` | One Day | `5HRx964pvIFS5rYcfjJhTT` |
| `feature--order-2024` | Order | `7I6n8YzpPmbpVwElH9fi5Q` |
| `feature--guest--treasure-2024` | Treasure | `4XcL8MB78aDAlbGQVntnph` |
| `feature--vibes-on-vibes-2024` | Vibes on Vibes | `4rxFF4dNlg86J29KCedZGO` |
| `feature--wahala-2024` | Wahala | `6ZBXya9ewPZa6zXDRfPhog` |
| `feature--guest--way-back-2024` | Way Back | `5rOGgvxkgMOn5ZhyLHLDFz` |
| `feature--fuji-party-2025` | Fuji Party | `6YOByn9plxYPTA6oeLlRkb` |
| `freestyle--idan-buruku-2025` | Idan Buruku | `5DfbRtg9E4jx7SuCTbUUq6` |
| `feature--guest--miami-2025` | Miami | `7E6V32WYkgxZzXYpIUdSb8` |
| `feature--skido-2025` | Skido | `6Qd4tLoc62yDQCQHBrCmDy` |
| `feature--come-on-2025` | Come On | `5qbw4355HIRE3A7dWe1EzT` |
| `feature--goosebumps-2026` | Goosebumps | `0t2EfwpQMTpPThHvmbOWyA` |
| `single--rock-me-gentle-2026` | Rock Me Gentle | `6E55BUeTgdzkQqXsPD5LGh` |

### D. Deliberately held back / excluded

- `DJ Real — Lowo Kan (feat. Olamide)` (originally Dec 2016, produced by B-Banks; May 2026 Spotify upload is an NGwide Media vault re-upload).
- `KINGP — Igba (feat. Olamide & Jamopyper)` (originally mid-2020 on *KINGING* EP, produced by Pheelz; Nov 2025 upload is an NGwide Media vault re-upload).
- `Airdew — Share Update (2024 Remastered Remix)` (original remix released Apr/May 2022; Nov 2024 is a remaster).
- `godIsaacKing — DRIVE UP! - OLAMIDE Remix` (`7916424 Records DK`; unofficial DistroKid upload).
- `sped up nightcore — Wahala (CKay feat. Olamide) - Sped Up Version` (derivative upload).
- *Time and Space* album tracks (already derived from `content/albums/time-and-space.mdx`, with `time-and-space--burukutu` in `alsoSingles`).

## Decisions and assumptions

- Preserve every existing `id` verbatim (including `feature--ara-600m-2025` and `feature--ibadi-2026`) so fan favorites, playlists, and deep links never break.
- Use Title Case for display titles matching existing `catalog.json` rows (`Ijo Alhaji`, not `IJO ALHAJI`) and keep `era: "legacy"` for all 2024–2026 rows.
- Do not add `appleMusicId` (no existing row in `catalog.json` uses it; keep provider pattern consistent with `spotifyTrackId` / `youtubeId` / `audiomackUrl`).
- Keep `content/songs/catalog.json` 2-space indented, sorted chronologically by `year` ascending, then alphabetically by `title` within each year (moving `feature--ara-600m-2025` into the 2026 section).
- Verify all 26 newly added/backfilled Spotify track IDs with `npm run verify:spotify-ids`; only keep IDs that return `verdict: "pass"`.
- No Supabase CMS sync is required (songs live in `content/songs/catalog.json` + album MDX files).

## Files expected to touch

- `docs/prompts/24-song-catalog-december-2026-update.md` (this prompt + execution record)
- `content/songs/catalog.json` (481 -> 491 explicit entries; `alsoSingles` remains 36)
- `scripts/spotify/out/spotify-dec2026-proposals.json` and `scripts/spotify/out/spotify-dec2026-verified.json` (verification artifacts)
- `src/lib/changelog.ts` and `CHANGELOG.md` (new `2026-12-10` entry)
- Note: `npm run build` runs `prebuild` (`scripts/stamp-sw-version.mjs`), which may touch `public/sw.js`.

## Requirements and security considerations

1. Expected explicit entry count in `content/songs/catalog.json` becomes 491; `alsoSingles` remains 36.
2. Embeds only — no hosted audio or video, no copied lyrics, no cover-art downloads.
3. All `spotifyTrackId` values must be 22-character base62 IDs verified via `npm run verify:spotify-ids` and validated by `npm run check:embed-ids`.
4. No secrets logged or committed; keep `.env.local` usage confined to `npm run verify:spotify-ids` via `--env-file=.env.local`.
5. Keep the site disclaimer, provider consent, and takedown kill-switch intact.

## Acceptance criteria

- All 10 new 2024–2026 features appear once in `/songs` under `Legacy` with accurate year, artist credit, source URL, and working Spotify embed.
- `Ara (600M)` shows year `2026` with its updated Spotify citation while preserving `feature--ara-600m-2025`.
- `Ibadi` (`feature--ibadi-2026`) clarifies its Sep 2026 NGwide Media vault release context.
- All 16 backfilled rows retain their existing `youtubeId` / `audiomackUrl` and add verified `spotifyTrackId` embeds.
- All 26 proposals pass `npm run verify:spotify-ids`.
- `src/lib/changelog.ts` and `CHANGELOG.md` include the `2026-12-10` update.
- `check:embed-ids`, `report:coverage`, `tsc --noEmit`, `npm run lint`, and `npm run build` all pass cleanly.

## Checks to run

- `npm run verify:spotify-ids -- scripts/spotify/out/spotify-dec2026-proposals.json scripts/spotify/out/spotify-dec2026-verified.json`
- `npm run check:embed-ids`
- `npm run report:coverage`
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`
- `git diff --check` and `git status --short`

## Exact manual test steps

1. Run `npm run dev` and open `/songs`.
2. Sort by Newest and filter to the `Legacy` era + `Feature` type.
3. Search for `My Dear`, `Fuji Convoy`, `Together`, `Welcome To Lagos`, and `Ijo Alhaji` — verify each appears once dated 2026 with its expected host artist and playable Spotify embed.
4. Search for `Ara (600M)` and confirm it displays `2026` with both YouTube and Spotify embeds.
5. Search for `Contraband`, `Level Up`, `One by One`, `Tingrado`, and `Wise 2.0` — verify their 2024–2025 dates, artist credits, and Spotify embeds.
6. Search for `Goosebumps`, `Come On`, `Rock Me Gentle`, `Fuji Party`, `Miami`, `Skido`, and `Idan Buruku` — confirm Spotify is now available alongside existing embeds.
7. Open `/changelog` and confirm the `10 December 2026` entries render and link to `/songs` and `/songs?era=legacy`.

## Execution record

- User approved the prompt via the Yes/No panel on 10 December 2026.
- Added 10 verified Legacy-era `feature` rows to `content/songs/catalog.json` (481 -> 491 explicit entries; 36 `alsoSingles` unchanged).
- Updated `feature--ara-600m-2025` (`year` 2025 -> 2026, moved into the 2026 section, Spotify source citation) and clarified `feature--ibadi-2026` (Sep 2026 NGwide Media vault release note).
- Backfilled 15 existing 2024–2026 rows with verified `spotifyTrackId` embeds; held back `freestyle--5am-in-ojo-2024` (`5am in OJO Freestyle`) per the pass-only rule because `verify-spotify-ids.mjs` returned `title_mismatch` against `"5am in Ojo"` (existing `youtubeId` remains intact).
- Added the `2026-12-10` entry to `src/lib/changelog.ts` and `CHANGELOG.md` (reflecting 15 Spotify backfills).
- Checks run after edits:
  - `npm run verify:spotify-ids -- scripts/spotify/out/spotify-dec2026-proposals.json scripts/spotify/out/spotify-dec2026-verified.json` -> `Pass 25, fail 0` (25/25 `pass (exact)`).
  - `npm run check:embed-ids` -> `embed ID validators + kill-switch: all checks passed`.
  - `npm run report:coverage` -> `Catalogue entries: 491`, `Spotify 180`, `YouTube/YTM 324`, `Audiomack 1`, `Playable at all 386`, `More than one option 119`.
  - `npx tsc --noEmit` -> passed with 0 errors.
  - `npm run lint` -> passed with 0 errors.
  - `npm run build` -> passed (`184/184` static pages generated; `prebuild` stamped `public/sw.js` version from `3feaa19a5a` to `d3463daf51`).
  - `git diff --check` -> clean.

