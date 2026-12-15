# Round 9 — changes

## Part 1 — Icons (done)
- Real favicon.ico, PNG sizes, apple-touch-icon, og-image.png generated from the logo (`scripts/make-icons.mjs`).
- Same-origin icon links (no storage dependency), web manifest, robots allows the icon paths.

## Part 2 — SEO, storefront (done)
- Per-page title, description, canonical, og:/twitter: tags and robots written server-side (`server/seoHead.ts`).
- Product pages: Product + BreadcrumbList JSON-LD.
- Sitemap leaves out hidden and per-panel noindex panels. Site-wide noindex → empty sitemap and `Disallow: /`.

## Part 3 — Admin SEO tab (done)
- New "SEO" tab (owner, developer, admin). Staff do not see it.
- Site-wide: title template, home title, home description, default social image, Google verification, GA4 ID, hide-whole-site switch.
- Per panel: SEO title, description, social image, hide-from-Google, Google-style preview.
- SEO health checklist. Stored in the existing settings JSON, so **no migration** and backups include it.

## Part 4 — Product images and icons (done)
- `ProductImage` shows a branded placeholder when a photo is missing or fails to load (product dialog, product page, gallery thumbnails, panel section, admin list). Previously these went blank.
- `PlatformBadge` on every card, derived from the panel's own compatibility/tag text (`shared/platform.ts`). Tags like "EXTERNAL IPA" count as iOS.
- Shared product photos are intentional (see server/store.ts). No mapping was changed. Tell me any panel that shows the wrong picture.

## Part 5 — Admin control of the storefront (partly done)
- **Brand colour** (6-digit hex, reset button). Applies to buttons, ticker, accents. Uses runtime CSS variables (`index.css`), since Tailwind `@theme inline` was baking the colour in.
- **Footer links** (up to 8; https, mailto, tel or / only).
- **Home section order** (up/down buttons for hero, catalog, free panels, benefits, reviews, FAQ, contact).
- Save/discard bar already existed ("Unsaved changes").
- **Not done:** editing every hard-coded storefront label (buttons, empty states, error text). Storefront copy for headings already existed. Drag-and-drop (I used up/down buttons). A separate publish step (the existing Save is the publish step).

## Part 6 — Season sounds and schedule (done)
- Each season (winter, rainy, autumn, summer, spring) has its own background loop, tap sound, on/off switches and volume (0–100%).
- The loop fades in over ~0.8 s when the season changes. This is a fade-in, not an overlapping crossfade.
- Tap sound follows the active season and falls back to the store-wide tap sound.
- **Schedule:** choose a season with start date and optional end date (Sri Lanka time, whole days, no clock time). Schedule overrides manual/auto while active. An empty end date means "from start until I turn it off".
- Status line shows what is on now: "Manual: Winter", "Auto", or "Schedule".
- **Upload limit is 5 MB** (MP3, WAV, OGG), the existing limit. Your request said 3 MB; I kept 5 MB. Tell me if you want 3.

## Part 7 — New Year, date-only (done)
- Start and end are dates (Sri Lanka time). No clock time.
- Countdown banner in the N days before start (pre-announce days, 0–60). Shows days, not time.
- Live window: message banner, fireworks (off when visitors prefer reduced motion), optional sound once per visit.
- Ends automatically after the end date.
- Old datetime fields are still in the database and the backup format, but no longer used.

## Part 8 — Wallet groundwork (done, no money logic)
- Wallet switch, off by default. Admin "Wallet" tab shows "Not enabled yet".
- Migration `0007_wallet_groundwork`: `wallet_accounts` and `wallet_transactions` (amounts as whole cents). No route writes to them. No top-ups or payments.

## Tests and checks
- `pnpm test`: all pass (94 tests, including new: platform, colour, Colombo dates, New Year boundaries, season schedule, section order).
- `pnpm check` clean. `pnpm build` passes.
- Live storefront checks against local MariaDB (migrations applied):
  - Brand colour applies (button `rgb(26,115,255)`).
  - New Year: countdown "6 DAYS UNTIL NEW YEAR" in pre-state; fireworks + message while live; nothing after the end date.
  - Footer link appears. No page overflow at 1280px or 390px.

## Not verified
- **Admin pages were not clicked** (Manus login is not available here). Check every new admin control with the owner login: season sounds upload, schedule, New Year dates, brand colour, footer links, section order, SEO tab, Wallet tab.
- Season sounds in the browser (audio playback) were not tested with real files.
