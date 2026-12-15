# NOIZY CHEAT — e-mail setup (Resend)

Verification links, password resets and support notices are sent through **Resend**.
If customers say "no e-mail arrives", it is almost always one of these 4 things.

## 1. Server settings (set on your host, then restart)
| Variable | Example | Notes |
|---|---|---|
| RESEND_API_KEY | re_xxxxxxxx | Resend dashboard -> API Keys |
| CUSTOMER_EMAIL_FROM | NOIZY CHEAT <support@noizycheat.store> | Must be on YOUR domain |
| PUBLIC_ORIGIN | https://noizycheat.store | Used for the links inside e-mails |
| SUPPORT_EMAIL | support@noizycheat.store | Optional: customers' replies go here |

## 2. Verify your domain in Resend (the most common cause)
Resend -> Domains -> Add domain -> copy the DNS records (SPF, DKIM) into your DNS provider -> wait for "Verified".
- A Gmail / Yahoo / Outlook address can NOT be used as the sender.
- `onboarding@resend.dev` only delivers to the e-mail of your own Resend account.

## 3. Check it from the admin panel
Admin -> Customer recovery -> **E-mail delivery check**:
- It lists every setup problem in plain language.
- "Send a test email to me" sends a real message; if it fails, it shows the exact reason
  (key refused, domain not verified, test mode, rate limit, Resend down, network).
- The server log also prints `[Email] SETUP PROBLEM ...` at start-up and `[Email] NOT SENT ...` on every failure.

## 4. What the code now does for you
- Retries short outages (network, 429, 5xx) up to 3 times; one idempotency key, so no duplicate e-mails.
- If OUR sending fails, the 60-second wait is cancelled so the customer can press Resend straight away.
- "Forgot password" on an account that was never verified now sends a fresh verification link
  (before, it silently did nothing). The visitor still sees the same neutral message.
- Replies go to SUPPORT_EMAIL; every e-mail has a plain-text version and a "copy this link" fallback.
- Customers only ever see a generic message; the technical reason is for admins only.

Tell customers to check Spam/Promotions once — a brand-new domain can land there for the first days.
