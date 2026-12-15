# NOIZY CHEAT Store

A complete red-and-black Sri Lankan mobile-panel storefront with a Manus-authenticated admin panel. Customers browse panels with LKR prices, manage verified accounts and private support tickets, and place orders through WhatsApp. Admin access is approved by role on the server.

## Stack

React 19 + Vite + Tailwind v4 + wouter on the client, tRPC v11 + Express + Drizzle ORM on the server, with a managed MySQL database and Manus image storage.

## Local commands

- `pnpm dev` — development server on port 3000.
- `pnpm build` / `pnpm start` — production build and server.
- `pnpm check` — TypeScript check.
- `pnpm db:push` — generate and apply schema changes.
- `pnpm db:seed` — seed the store (the server also runs the idempotent seed on boot).

## Admin access

Open `/admin2010` and sign in with the approved Google/Manus account. Access is enforced on the server using the configured Manus owner identity (`OWNER_OPEN_ID`, when deliberately configured) or an active account in the `admins` table.

On a fresh database, the only automatically bootstrapped owner is the email configured by `PRIMARY_OWNER_EMAIL`. The sample/demo owner email is not hardcoded. Existing admin roles and disabled-account decisions are preserved across server restarts. The primary owner cannot be demoted or removed through the account-management API.

| Role | Permissions |
| --- | --- |
| Owner | Full access, admin account approvals, and backup restore |
| Admin | Manage products, storefront content, settings, orders, and support replies; cannot manage admin accounts or restore backups |
| Staff | Read orders and support conversations; update order status; cannot change store content or send support replies |

## Configuration

Copy `.env.example` to your deployment secret manager or local `.env` and provide real values. Never commit secrets. In production, set `PUBLIC_ORIGIN` to the exact HTTPS site origin, configure Google OAuth with `${PUBLIC_ORIGIN}/api/oauth/google/callback` as an authorized redirect URI, and provide Turnstile, database, Manus, and verified email-sender credentials. Set `TRUST_PROXY_HOPS` only to the known reverse-proxy depth. See `PROFESSIONAL_AUDIT.md` for the full deployment checklist and verification boundaries.

## What the admin manages

Panels (photos, gallery, durations and LKR prices, visibility, order), home page hero text and benefits, announcement bar, logo, reviews, FAQ, orders log with status, WhatsApp/Telegram and maintenance mode, and JSON backup/export or restore.

The Overview opens with a **Store control center**: red-glow switches turn the whole storefront on/off (maintenance), plus the announcement bar, ticker, hero, hero stats, catalog, benefit cards, reviews, FAQ, contact section and floating WhatsApp bubble. Each switch saves instantly and the storefront drops that section on the next load. The Home page editor has the same section switches as a draft, and every panel row has a star for the red HOT highlight plus a live/hidden toggle. Reviews and FAQ entries also have quick visibility switches.

The storefront catalog is a two-column flow on larger screens. Settings also control the animated logo loader, snowfall, Santa pass, ticker/seasonal copy and motion speed. Maintenance mode accepts an optional local reopen time; visitors see a live countdown and the store reopens automatically after it expires. The main catalog, benefits, reviews, FAQ and contact headings/descriptions are editable from **Settings → Storefront copy**.

Images uploaded in the admin are resized in the browser (max 1200 px JPEG) and stored through Manus managed storage. The order log records every WhatsApp buy-button tap; payment still happens in WhatsApp.

## Backup format

Settings → Backup & restore exports a JSON file with `noizyBackup`, `exportedAt` and `store` (settings, products, reviews, FAQs). Restoring replaces those four sections; photos stay in storage and are linked by URL. This JSON export does not include customer accounts, order history, support tickets/messages, verification records, or private attachment blobs; use a protected database snapshot for full disaster recovery.
