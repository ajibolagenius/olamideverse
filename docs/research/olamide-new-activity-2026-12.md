# Olamide: new activity check (December 2026)

- **Date researched:** 2026-12-24
- **Method:** I compared `content/songs/catalog.json` (491 rows), `content/albums/*.mdx` and `content/media/media.json` against two extended web searches (streaming listings plus Nigerian and UK press).
- **Newest items already in the catalogue:** the *Time and Space* album (`content/albums/time-and-space.mdx`, including Elohim, Burukutu and Oshey), the 2026 singles (Come On, Rock Me Gentle, Come Kulosa, Zion, Formation with Adekunle Gold, and others) and the Time and Space lead video (20 Oct 2026). The `legacy` era timeline already mentions the O2 announcement.

The archive is close to current. Almost every 2026 release the searches found is already seeded.

## Songs & releases

I found no new songs that are missing from the catalogue.

| Title | Primary artist(s) | Role | Release date | Type | Era | Streaming IDs | Status | Source |
|---|---|---|---|---|---|---|---|---|
| None new | | | | | | | | |

These were checked and are already present: Elohim, Oshey and Burukutu (Time and Space), Come On, Rock Me Gentle, Come Kulosa, Zion, and Formation (Adekunle Gold ft. Olamide, 9 Apr 2026).

## Live performances & shows

| Date | Event | Venue / city | Notes | Source |
|---|---|---|---|---|
| 2026-12-18 | YBNL: The Reunion (part of Future Fest 2026, 11–20 Dec) | Oasis Ground, Coastal Road, Victoria Island, Lagos | Billed with Adekunle Gold, Fireboy DML, Young Jonn, Pheelz, Lil Kesh and DJ Enimoney. Asake was not on the bill. The sources were written before the show, so whether it happened is unconfirmed. | https://lifestyle.thecable.ng/olamide-announces-ybnl-reunion-concert-for-december-18/ · https://www.legit.ng/entertainment/celebrities/1740797-olamide-announces-ybnl-reunion-concert-shares-what-expect-show/ |
| 2027-03-25 (upcoming) | Olamide at The O2 (headline show) | The O2 Arena, London | Announced Oct 2026 with Hera Touring and YBNL. Presale opened 21 Oct and general sale 23 Oct. Doors 6:30 PM. It is already mentioned in the `legacy` era timeline but has no media row. | https://www.theo2.co.uk/events/detail/olamide · https://notjustok.com/news/olamide-annouces-o2-arena-headline-concert/ · https://culturecustodian.com/olamide-o2-arena-march-2027/ |

## Other appearances

None found beyond what is already in `media.json` (the Time and Space video, the Mainland Block Party on New Year's Day 2026, the April 2026 Gamma Africa item and the Flow with Korty interview).

## Unconfirmed / needs checking

- **YBNL Reunion (18 Dec 2026):** I could not confirm that it took place or find a recap or footage. One report says Fireboy DML was missing from the announcement flyer. Look for post-show coverage or an official clip before seeding.
- **O2 date:** one aggregator lists 27 March 2027. The O2's official page and the press say 25 March, so treat 25 March as correct.
- **Spotify metadata:** Spotify shows a 16 Nov 2026 publish date for Elohim and Oshey. If the album MDX uses a different release date, check it against the official YBNL announcement.

## Seeding notes

- **YBNL Reunion:** add it to `content/media/media.json` as `type: "live"`, `year: 2026`, era `legacy`, only after the show is confirmed. A `youtubeId` is needed only if an official clip appears.
- **O2 show:** this is a future event. Leave it in the `legacy` era timeline until 25 Mar 2027, then add a `type: "live"` media row with a verified clip.
- **Schema gaps:** media items have no field for exact date, venue or city, and no "upcoming" status. If show listings matter, a `date` and a `venue` field would cover them. Songs need no changes.

---

## Follow-up: thorough feature pass (2026-12-24)
Compared against `content/songs/catalog.json`, which has 46 entries from 2024–2026, including 2026 features: Ara (600M), Come Kulosa, Come On, Formation, Fuji Convoy (Remix), Goosebumps, Ibadi, Idi Bad, Ijo Alhaji, My Dear, Together, Welcome To Lagos, Zion. Also the singles Omo Naija and Rock Me Gentle, plus the *Time and Space* album file, which includes "Jaiye" ft. FOLA.

### New: not in the catalogue
| Title | Primary artist | Olamide's role | Date | Type | Era | Status | Notes | Sources |
|---|---|---|---|---|---|---|---|---|
| swagged out | FOLA | feature (verse) | 10 Dec 2026 | feature | legacy | documented (YouTube Music `8JcK499rFnY`) | Prod. Eskeez & Magicsticks; second FOLA × Olamide record in under a month, after "Jaiye". Apple Music lists it as a 1-song single; it was in Pulse's 11 Dec New Music Friday. | [notjustok](https://notjustok.com/songs/fola-olamide-swagged-out/), [High Vibes Distro](https://blog.highvibesdistro.com/fola-olamide-swagged-out-single-december-2026/) |

### Confirmed already in the catalogue (no action)
- My Dear (FirstKlaz ft. Olamide), Spotify single, 4 Dec 2026. [Spotify](https://open.spotify.com/album/45tuvFp50g2PyzsMJDHFeM)
- Welcome To Lagos (Patoranking ft. Olamide), 10 Nov 2026. [Pulse](https://www.pulse.ng/story/detty-december-new-music-friday-wande-coal-patoranking-2026111310531073945)
- Come Kulosa (Shoday ft. Olamide), May 2026. [notjustok](https://notjustok.com/songs/shoday-billionboi-olamide-come-kulosa/)
- Formation (Adekunle Gold ft. Olamide), 9 Apr 2026. [Pulse](https://www.pulse.ng/story/adekunle-gold-olamide-formation-song-2026040911393055846)
- Jaiye (Olamide ft. FOLA), *Time and Space* track 7, 16 Nov 2026. [tooXclusive](https://tooxclusive.com/songs/olamide-fola-jaiye/)

### Live: now confirmed
- **YBNL Reunion, Future Fest '26.** 18 Dec 2026, Oasis Ground, Victoria Island, Lagos. It took place: recaps report Olamide headlining and performing "Burukutu", with Fireboy DML, Lil Kesh and Pheelz. Bella Shmurda's surprise appearance is reported by one outlet only. No recap confirms Adekunle Gold or DJ Enimoney. [Goldmyne TV](https://goldmyne.tv/ybnl-reunion-concert-olamide-fireboy-lil-kesh-and-pheelz-set-lagos-ablaze/), [Vistanaij](https://www.vistanaij.com/news/olamide-and-fireboy-dml-take-the-stage-at-the-ybnl-reunion/), [notjustok (announcement)](https://notjustok.com/news/olamide-assembles-the-ybnl-avengers-for-december-2026-concert/)

### Gaps
- No Sept–Oct 2026 Olamide feature turned up in any query.
- "swagged out": YouTube Music ID `8JcK499rFnY` added (confirmed by the site owner). Add `spotifyTrackId` once seen.
- Searches can miss deep album cuts where Olamide guests on another artist's LP. A per-artist check (e.g. the 2026 albums by YBNL alumni) would close that.
