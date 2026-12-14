# Saliway website

Swedish (default) and English website for Saliway. One goal: the visitor sends the consultation request form.

Sources of truth: `assets/client-brief.md` and `assets/saliway-brand-guide.md`.

## Stack

Next.js 16 (App Router, TypeScript) · next-intl (`/sv`, `/en`) · Tailwind CSS v4 · Supabase (EU) · Resend · Vercel

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in what you have
npm run dev                  # http://localhost:3000 -> /sv
```

Without Supabase and Resend keys, the form still works in development: the request is printed in the terminal and is not stored.

## Content rules

- All texts live in `messages/sv.json` and `messages/en.json`. No text in components.
- A text is either copied word for word from the source files, or registered as a draft in `content/drafts.json`.
- `npm run drafts` builds `content/drafts-for-approval.md` for the client.
- `npm run check:content` checks: same keys in both languages, source/draft status, max 20 words per sentence, max 3 sentences, no hype words, no "I"/"jag" in Saliway's voice (it speaks as "we"/"vi"), no color outside the brand tokens.
- `npm run check:content -- --prelaunch` also fails on drafts that are not approved and on `[[TBD]]` markers. It must pass before launch.

## Form behaviour

Validate → save in Supabase and email with Resend (both at the same time). If one of the two fails, the request is still kept by the other one. Only when both fail does the visitor see an error message (in the page language).

## Decisions taken on 2026-11-15

- Retention: requests are deleted 12 months after they were sent (the proposal in brief section 12). Done by a nightly job in `supabase/migrations/20261115000000_retention.sql`.
- Privacy policy contact: the contact form and LinkedIn, because no email address is decided yet.
- Business email (client decision 2026-12-14): Salar's Gmail, shown on the contact page, in the footer, in JSON-LD and llms.txt (`CONTACT_EMAIL` in `lib/site.ts`). No phone, no prices yet; the first call is free and 30 minutes.
- Booking calendar (client wants calendar + form, 2026-12-14): set `BOOKING_URL` in `lib/site.ts`; until then the contact page shows the form only. When it is set, the privacy text needs a paragraph about the booking service.
- Lint: `npm run lint` (ESLint 9 + eslint-config-next, added 2026-12-14).
- Organisation number / F-skatt: not shown until the company is registered (brief section 14, question 4).
- Server functions run in Dublin (`vercel.json`, region `dub1`), next to the Supabase database (Ireland, `eu-west-1`). Changed from Stockholm on 2026-11-22.

## Deploy (needs the client's own accounts)

1. **Supabase** – create a project in an EU region (for example Stockholm, `eu-north-1`).
   Database → Extensions: enable `pg_cron`. SQL editor: run all files in `supabase/migrations/` in order.
   Copy the project URL and the service role (secret) key.
2. **Resend** – add and verify the sending domain (choose the EU region if offered). Create an API key.
3. **GitHub** – push this repository to a private repository.
4. **Vercel** – import the repository. Set these environment variables **before the first build** (pages are static, so the site URL is read at build time):
   `NEXT_PUBLIC_SITE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `RESEND_FROM`, `NOTIFY_EMAIL`,
   `ANTHROPIC_API_KEY` (Sali chat) and `CHAT_IP_SALT` (any long random text, used to hash IP addresses),
   `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `TELEGRAM_ADMIN_CHAT_ID` and `CRON_SECRET` (see below).
   Add the custom domain.
5. **Site address and search engines** – `NEXT_PUBLIC_SITE_URL` is the one place for the site address (canonical, hreflang, sitemap, robots.txt, Open Graph, JSON-LD, llms.txt). Without it the code uses https://saliway-website.vercel.app (`lib/site.ts`).
   Only the production deployment (`VERCEL_ENV=production`) may be indexed; previews and local runs send `noindex, nofollow` and `Disallow: /`.
   Moving to the custom domain: add the domain in Vercel, set `NEXT_PUBLIC_SITE_URL` to it, redeploy, then redirect saliway-website.vercel.app to the domain (Vercel → Domains → Redirect, 308).
6. **Test on production** – send one form in Swedish and one in English. Check the row in Supabase and the email.

## Before launch

- All drafts approved by the client (`content/drafts-for-approval.md`), then `npm run check:content -- --prelaunch` passes.
- Privacy policy checked by someone who knows GDPR.
- Still open with the client: domain.

## Sali, the chat assistant

- Words: see `GLOSSARY.md`. Code: `app/api/chat/route.ts`, `lib/sali/`, `components/ChatWidget.tsx`.
- Model: Claude Haiku 5.5, effort low. Knowledge = the approved texts in `messages/*.json` (built into the system prompt in `lib/sali/prompt.ts`). New approved texts reach Sali automatically.
- The conversation lives only in the visitor's browser tab. The server stores numbers only: messages per hashed IP per day and the AI cost per month (`supabase/migrations/20261210000000_sali_guards.sql`).
- Guards: 20 messages per conversation, 60 per IP per day, 10 USD per month. Also set a 10 USD monthly spend limit in the Anthropic Console.
- "Book a call" in the chat puts the Summary for Saliway into the contact form's message field. The visitor sends it with the normal form.
- Without `ANTHROPIC_API_KEY` the chat answers "I can't answer right now" with the form link.

## Telegram and the Morning report

- Words: see `GLOSSARY.md`. Code: `app/api/telegram/route.ts`, `lib/sali/telegram-store.ts`, `lib/telegram.ts`, `lib/report.ts`, `app/api/report/route.ts`.
- Sali in Telegram is the bot @Saliway_bot. It uses the same model, prompt and guards as the website chat (`lib/sali/engine.ts`). Limits: 20 messages per conversation, 60 per Telegram account per day, the same 10 USD per month.
- Telegram gives a bot no history, so the conversation is kept in `telegram_conversations` and deleted one day after the last message (`supabase/migrations/20261211000000_telegram_and_report.sql`). `/start` begins a new conversation.
- "Book a call" in Telegram opens the contact page with the Summary for Saliway in the link (`?s=`); the form prefills it and removes it from the address bar.
- Request alert: after each Consultation request, Salar gets a Telegram message **without personal data** (language and company size only). Names, emails and messages stay in the email (client decision 2026-12-11, GDPR).
- Morning report: Vercel Cron calls `/api/report` at 06:00 and 07:00 UTC; only the run at 08:xx Swedish time sends (summer and winter time). It goes to `NOTIFY_EMAIL` and to Salar's Telegram, with numbers only. On the Hobby plan Vercel may start a cron job any time within the hour.
- Setup after deploy: `setWebhook` with `url=https://<site>/api/telegram`, `secret_token=$TELEGRAM_WEBHOOK_SECRET`, `allowed_updates=["message"]`. Bot texts (`telegram.*` in `messages/*.json`) go to BotFather with `setMyDescription`, `setMyShortDescription` and `setMyCommands`.
