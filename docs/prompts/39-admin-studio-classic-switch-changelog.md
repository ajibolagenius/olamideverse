# 39 — Admin in the studio style, an "old design" switch, changelog

## Goal
1. Bring the admin console (`/admin`) onto the Studio 2027 look that the public site got in prompt 37.
2. Let readers open the previous design from the footer once this ships to production.
3. Add a changelog entry for the revamp.

## Read / inspected
- `src/components/admin/AdminShell.tsx`, `AdminNav.tsx`, `ui.tsx` (header, badge, button and table primitives); 38 admin route files (~3.8k lines) under `src/app/admin/`.
- `.ov-site .ov-btn` overrides in `globals.css`, which are scoped to the public shell only.
- `src/components/chrome/SiteFooter.tsx`, `src/lib/changelog.ts` (newest entry: 2026-12-10).
- Branches: `main` (what production shows now, the pre-revamp design), `v1-archive`, `feat/studio-2027-home` (PR #1).

## 1. Admin restyle
- Run the same studioize pass used in prompt 37 over `src/app/admin/**` and `src/components/admin/**`. It swaps hex colours and the old ink/paper/danfo classes for studio tokens, `border-3` for `border`, and removes paste shadows.
- AdminShell: an ink header bar with the OLAMIDE|VERSE wordmark plus an "Admin" chip in spot yellow, and a flat paper sidebar with 1px rules. The skip link stays.
- `ui.tsx` primitives: AdminPageHeader becomes a mono kicker, an Anton title and a 1px rule. AdminTable gets a 1px border, an ink head row and no shadow. StatusBadge colours are kept (they carry meaning).
- Add `ov-site` to the admin root so admin buttons get the same studio `.ov-btn` treatment.
- No behaviour, data, auth or Server Action changes. RLS and admin guards are untouched.

## 2. "View the old design" (possible: yes, as a frozen deployment)
Keeping two full component trees in one app would double the code and couldn't be kept in sync. Instead:
- Create branch **`classic`** from `main` (the current production design) and push it. On the `classic` branch only, add:
  - a thin ink banner: "You're viewing the old design · Back to the new site →" linking to `NEXT_PUBLIC_SITE_URL`
  - `robots: { index: false }` in the root metadata, so search engines don't index a duplicate site.
- On this branch: the footer shows **"View the old design"** linking to `NEXT_PUBLIC_CLASSIC_URL`. It only renders when that variable is set. Add the variable to `.env.example`.
- **You (in Vercel):** deploy the `classic` branch (a branch domain such as `classic.<your-domain>`), then set `NEXT_PUBLIC_CLASSIC_URL` in production.
- The classic deploy shares the same Supabase project. It stays read-mostly and its Fan Zone and admin work as before. Its flags are read from the same settings.

## 3. Changelog
Add a newest-first entry dated 2026-12-24, "24 December 2026", with items:
- The new Studio design across every page (eras, discography, songs, slang, snippets, media, influence, impact, reading pages, Fan Zone), with paginated lists.
- "On this day" returns on the home page as an archive calendar.
- New share cards (Open Graph) for every page.
- Legacy-era moments now have titles.
- The old design stays one click away in the footer.

## Files
- `src/components/admin/*.tsx`, `src/app/admin/**`
- `src/components/chrome/SiteFooter.tsx`, `.env.example`, `src/lib/changelog.ts`
- `classic` branch: `src/app/(site)/layout.tsx` (or the root layout) for the banner and noindex

## Security
No secrets added. `NEXT_PUBLIC_CLASSIC_URL` is public by design. Admin auth, guards and service-role usage are unchanged.

## Acceptance
- Admin pages render in the studio style with no layout regressions at 1440 and 390, and lint, tsc and build pass.
- The footer link appears only when `NEXT_PUBLIC_CLASSIC_URL` is set. The classic branch builds, shows the banner and is noindex.
- `/changelog` shows the new entry first.

## Checks
`npx tsc --noEmit`, `npm run lint`, `npm run build` (both branches).

## Manual test
1. Sign in at `/admin` and open Dashboard, Eras, Albums and Settings. You should see the ink header, flat tables and studio buttons.
2. Set `NEXT_PUBLIC_CLASSIC_URL=https://example.com` in `.env.local` and restart dev. The footer should show "View the old design".
3. `git checkout classic && npm run dev`. The banner should show at the top and the page source should contain `noindex`.
4. Open `/changelog`. The 24 December entry should be first.

## Update
The "old design" switch (section 2) was removed at the user's request: footer link, `NEXT_PUBLIC_CLASSIC_URL`, its changelog line and the `classic` branch are gone.
