# Round 10 — changes

## SEO
- Crawler content moved from `<noscript>` into `#root` (home + product pages).
- Real 404 for unknown URLs (no soft 404). `X-Robots-Tag: noindex` for /api, /account, /admin2010.
- robots.txt no longer lists the admin path.
- Sitemap: no invented lastmod/changefreq/priority.
- og:image size tags only for the default image; og:image:alt added.
- Product JSON-LD: sku, category, seller. Organization: areaServed, Telegram sameAs.
- Google Fonts no longer render-blocking.
- Favicon: original NOIZY CHEAT logo, now also as 48/96/144px files (multiples of 48 for Google); same logo as Organization logo. The square N mark is kept at assets/noizy-mark.png if you want it later.

## Wallet (manual-approval top-ups)
- Customers: Account page → Wallet. Balance, add money (Bank transfer / Google Pay / PayPal), receipt upload, history, cancel a pending top-up.
- Owner: Admin → Wallet. Payment details per method (saved in settings, never sent to the public storefront), min/max top-up, request queue with receipt viewer, approve / reject with reason, manual credit/debit (owner and developer only), recent activity. Every approval/adjustment is audit-logged.
- Safety: balances change only inside one database transaction; a top-up can credit only once (UNIQUE topupId); the same payment reference cannot be used twice (UNIQUE referenceKey); debits can never go below zero; max 3 pending top-ups per customer; rate limited; hard caps (top-up LKR 500,000, balance LKR 1,000,000).
- Migration `0008_wallet_topups` (run migrations before use). No drizzle snapshot was generated for 0008; run `pnpm drizzle-kit generate` locally if you use it.

## Home page
- Section order: drag and drop (mouse) in addition to the arrows.

## Not done / not verified
- Google Pay and PayPal are NOT automatic. The customer pays to the details you enter and you approve. Automatic confirmation needs a PayPal REST app / Google Pay merchant account and API keys.
- Paying for a product from the wallet balance is not built; use "Manual debit" for now.
- Editing every hard-coded storefront label from admin: not done.
- Upload limit left at 5 MB as requested.
- Nothing was compiled or run here (no node_modules). New files were only syntax-checked. Run `pnpm install && pnpm check && pnpm test && pnpm build`, then click through: Admin → Wallet (save details, switch on) and Account → Wallet (send a test top-up, approve it).
