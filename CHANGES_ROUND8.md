# Round 8 (built on NOIZYCHEAT_ROUND7.zip)

## Admin -> Settings -> Holiday & motion controls
Every effect now has its own ON/OFF switch (press "Save settings" after changing):
- Season effects (master), Santa, Santa's friends (snowman + penguin), Merry Christmas headline,
  Scrolling ribbon, Logo loader, Touch sounds.
- Santa is no longer forced on: switching him off hides him on the home page AND the loading screen.
- Season picker: 5 seasons by hand (Winter, Rainy, Autumn, Summer, Spring) + Auto + Off.
  Picking a season also turns the season effects on, so it always shows.
- Ribbon position: very top / under header / under hero / above footer / very bottom.
- Realistic Santa picture (optional): upload a transparent PNG/WebP of a real-looking Santa and it
  replaces the drawing (transparency is kept). Clear it to return to the drawing.

## Santa
- New, much more detailed Santa (shaded suit, fur trim, beard, belt, boots, gift sack) with a run cycle,
  running with a snowman and a penguin.
- A photo-real Santa cannot be drawn in code; use the upload above for true realism.

## Notes
- New settings keys: showSantaFriends, santaImageUrl, showSeasonalMessage, tickerPosition.
  Old saved settings keep working (missing keys fall back to defaults).
- Tests added in client/src/lib/season.test.ts. Parsed with the TypeScript parser (no syntax errors);
  the full typecheck / vitest / build were NOT run here (no node_modules, no network). Run:
  pnpm install && pnpm check && pnpm test && pnpm build

## E-mail (professional rework) — see EMAIL_SETUP.md
- Real failure reasons (key refused / sender domain not verified / test mode / bad sender / rate limit / provider down / network)
  shown to admins in plain language; customers still see a generic message.
- Admin -> Customer recovery -> E-mail delivery check now lists setup problems (e.g. Gmail used as sender) and the test button shows the exact reason.
- Start-up log lists e-mail setup problems. Retries with a single idempotency key. Reply-To = SUPPORT_EMAIL.
- Cooldown is released when OUR send fails; forgot-password on an unverified account sends a verification link instead of doing nothing.
- One branded template (HTML + plain text, escaped) for verify / reset / delete / test e-mails: server/emailTemplates.ts.
- New tests: server/emailService.test.ts. The core logic was also smoke-tested with a mocked Resend (retry, classification, cooldown, templates) — all passed.
  Not run here: full vitest/typecheck/build, and no real Resend call (no network).

## Mobile product view
- Product images are square, but cards and the product page cropped them to 4:3 (top/bottom cut off). Now shown whole (square, nothing cut).
- Product cards show the price ("From Rs. X"), so people see prices without opening each panel.
- Product page on phones: duration/price picker moved right under the title (it was below the description and video),
  and a fixed bottom bar shows the chosen option, its price and the Buy Now button while scrolling (safe-area aware).
- Photo thumbnails are now tappable (they did nothing before); larger body text on phones.
- Not checked on a real phone/browser (none available here): please open a product on your phone and tell me what still looks off.
