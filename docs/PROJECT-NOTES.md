# Saliway website

Swedish (default) and English website for Saliway. One goal: the visitor sends the consultation request form.

Sources of truth: `assets/client-brief.md` and `assets/saliway-brand-guide.md`.


## Photos, hero and position (2026-12-23)

- The client asked for real photos instead of drawings, a hero that shows AI at first sight, and motion when the pointer is on a photo. He approved the preview on 2026-12-23.
- The website and Sewa do not name a type or size of customer any more (no "small and medium businesses"). Saliway works with AI for everyone.
- Hero: `HeroTitle` (the lines are in `home.hero.titleLines`), `MindPhoto` and `PointerDrift` in `components/home/`. The light on the head plays once when the page opens and again while the pointer is on the hero.
- Photos: `lib/photos.ts` (file and crop), `components/photos/` (bands, steps, call to action), `messages/*.json` under `photos` (alt texts), `docs/PHOTOS.md` (sources).
- Large titles use the optical size of Inter (`axes: ['opsz']` in `app/[locale]/layout.tsx`).
- `prefers-reduced-motion` turns all of this motion off. Phones have no pointer: there the band of light runs over a photo while it scrolls past the middle of the screen (only browsers with scroll-driven animations).

## One brand, and Sewa (2027-01-02)

- Saliway is one brand. No founder name, photo or personal link on the site. Only the privacy policy names Salar, as the data controller (GDPR).
- The chat assistant is called Sewa (Sali until 2027-01-02). Internal names stay: `lib/sali/`, database tables, environment variables, API routes and file names of photos.
- `LINKEDIN_URL` in `lib/site.ts` is `null` until Saliway has its own page; then every link comes back by itself.
- Client cases: `home.examples.items` 1 and 2. `quote` stays empty until the client has approved the words in writing.
- After publishing: send the new `telegram.description` to BotFather (`setMyDescription`, sv and en), because it holds the assistant's name.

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
- Privacy policy contact: the contact form and the business email (LinkedIn was removed on 2027-01-02).
- Business email (client decision 2027-01-02): `hello.saliway@gmail.com`, shown on the contact page, in the footer, in JSON-LD and llms.txt (`CONTACT_EMAIL` in `lib/site.ts`). No phone, no prices yet; the first call is free and 30 minutes.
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
   `ANTHROPIC_API_KEY` (Sewa chat) and `CHAT_IP_SALT` (any long random text, used to hash IP addresses),
   `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `TELEGRAM_ADMIN_CHAT_ID` and `CRON_SECRET` (see below).
   Add the custom domain.
5. **Site address and search engines** – `NEXT_PUBLIC_SITE_URL` is the one place for the site address (canonical, hreflang, sitemap, robots.txt, Open Graph, JSON-LD, llms.txt). Without it the code uses https://saliway-website.vercel.app (`lib/site.ts`).
   Search engines are closed for now: see "Search engines" below. Previews and local runs always send `noindex` and `Disallow: /`.
   Moving to the custom domain: add the domain in Vercel, set `NEXT_PUBLIC_SITE_URL` to it, redeploy, then redirect saliway-website.vercel.app to the domain (Vercel → Domains → Redirect, 308).
6. **Test on production** – send one form in Swedish and one in English. Check the row in Supabase and the email.

## Search engines

**The site is closed for search engines** (client decision 2026-12-23). The switch is `SEARCH_ENGINES_OPEN` in `lib/site.ts`. While it is `false`:

- Every page has `<meta name="robots" content="noindex, follow">`, and every answer (also pictures and files) has the header `X-Robots-Tag: noindex`.
- `robots.txt` lets search engines in. They must read the "noindex": a page that is only blocked in `robots.txt` can still be listed. AI crawlers are blocked, and the sitemap is not named.

To open the site:

1. First connect the own domain and set `NEXT_PUBLIC_SITE_URL` (see "Deploy"). Moving a site that is already in Google costs time.
2. Set `SEARCH_ENGINES_OPEN = true` and deploy.
3. Google Search Console: add the domain, put the code in the Vercel variable `GOOGLE_SITE_VERIFICATION` (Bing: `BING_SITE_VERIFICATION`), deploy, and send `/sitemap.xml`. Leave "Search generative AI" on its default, so the site can be shown in AI Overviews and AI Mode.
4. Make a Google Business Profile for Saliway in Örebro. For local searches it is as important as the website.

What is built in:

- Titles and descriptions: `meta` in `messages/`. One title per page, at most about 60 characters.
- Facts per page (photo, kind of page, day of the last change): `lib/pages.ts`. **Change `updated` when the text of a page changes.** The sitemap and the structured data use it.
- Structured data: `lib/jsonld.tsx`, one graph per page. Real facts only, with the same words as the page.
- Share images (LinkedIn, WhatsApp and others): `app/[locale]/share/[file]/route.tsx`, made at build time from the title and the photo of the page.
- File names of photos say what the photo shows.

## Security

Review 2026-12-23 (client request: the highest level). Rules for new code:

- **Only our own scripts run.** `npm run build` builds twice (`scripts/build.mjs`): the first build makes the pages, then a hash of every script in the HTML goes to `proxy.ts`, which sends a Content Security Policy with each page. A new script, style, font, picture or connection from another website is blocked until `lib/security-headers.ts` allows it. Prefer to host it here.
- Other headers for the whole site: `lib/security-headers.ts`. Report address: `/.well-known/security.txt`.
- **Database:** only the server (service role) reads and writes. Row level security is on for every table, without policies. New tables are closed for the public keys from the first moment (`supabase/migrations/20261225000000_safe_defaults.sql`). A new table needs `grant ... to service_role` only.
- **Limits** count the network of the visitor (`lib/client-ip.ts`), as a hash. Sewa has a limit per visitor, per day for all visitors, and per month in money (`lib/sali/guards.ts`).
- A link in an email that signs a person in works for 30 days (`lib/jobs/links.ts`).
- Secrets are only in Vercel, marked "sensitive". The whole Git history was searched on 2026-12-23: no secrets.
- Packages: `npm audit` had no findings on 2026-12-23. Wait some days before you take a brand new version of a package.

## Before launch

- All drafts approved by the client (`content/drafts-for-approval.md`), then `npm run check:content -- --prelaunch` passes.
- Privacy policy checked by someone who knows GDPR.
- Still open with the client: domain.

## Sewa, the chat assistant

- Words: see `GLOSSARY.md`. Code: `app/api/chat/route.ts`, `lib/sali/`, `components/ChatWidget.tsx`.
- Model: Claude Haiku 5.5, effort low. Knowledge = the approved texts in `messages/*.json` (built into the system prompt in `lib/sali/prompt.ts`). New approved texts reach Sewa automatically.
- The conversation lives only in the visitor's browser tab. The server stores numbers only: messages per hashed IP per day and the AI cost per month (`supabase/migrations/20261210000000_sali_guards.sql`).
- Guards: 20 messages per conversation, 60 per IP per day, 10 USD per month. Also set a 10 USD monthly spend limit in the Anthropic Console.
- "Book a call" in the chat puts the Summary for Saliway into the contact form's message field. The visitor sends it with the normal form.
- Without `ANTHROPIC_API_KEY` the chat answers "I can't answer right now" with the form link.

## Telegram and the Morning report

- Words: see `GLOSSARY.md`. Code: `app/api/telegram/route.ts`, `lib/sali/telegram-store.ts`, `lib/telegram.ts`, `lib/report.ts`, `app/api/report/route.ts`.
- Sewa in Telegram is the bot @Saliway_bot. It uses the same model, prompt and guards as the website chat (`lib/sali/engine.ts`). Limits: 20 messages per conversation, 60 per Telegram account per day, the same 10 USD per month.
- Telegram gives a bot no history, so the conversation is kept in `telegram_conversations` and deleted one day after the last message (`supabase/migrations/20261211000000_telegram_and_report.sql`). `/start` begins a new conversation.
- "Book a call" in Telegram opens the contact page with the Summary for Saliway in the link (`?s=`); the form prefills it and removes it from the address bar.
- Request alert: after each Consultation request, Salar gets a Telegram message **without personal data** (language and company size only). Names, emails and messages stay in the email (client decision 2026-12-11, GDPR).
- Morning report: Vercel Cron calls `/api/report` at 06:00 and 07:00 UTC; only the run at 08:xx Swedish time sends (summer and winter time). It goes to `NOTIFY_EMAIL` and to Salar's Telegram, with numbers only. On the Hobby plan Vercel may start a cron job any time within the hour.
- Setup after deploy: `setWebhook` with `url=https://<site>/api/telegram`, `secret_token=$TELEGRAM_WEBHOOK_SECRET`, `allowed_updates=["message"]`. Bot texts (`telegram.*` in `messages/*.json`) go to BotFather with `setMyDescription`, `setMyShortDescription` and `setMyCommands`.

## Job matching

Free test service (client request 2026-12-23): a person uploads a CV and gets at most five fitting jobs a day from Platsbanken. Words: see `GLOSSARY.md`.

- Pages: `/sv/jobbmatchning` (sign-up) and the account (see "Accounts"). `/sv/jobbmatchning/din-sida` only opens the personal links in the emails. Linked from the Services menu, the footer, the home page and the Services page (client request 2026-12-23, `components/jobs/JobsPromo.tsx`). Still `noindex` and not in the sitemap during the test. All links disappear when `JOBS_ENABLED` is not 1 (after a new deployment). Code: `lib/jobs/`, `app/api/jobs/`, `components/jobs/`.
- **Closed in production until `JOBS_ENABLED=1`.** The pages are static, so deploy again after you change it.
- Flow (client request 2026-12-23: as little work as possible): the person gives a CV and an email address -> the AI chooses the profile and the filters (job titles, county, driving licence) -> a code by email, written on the same page -> the account opens and the first search (14 days back) starts -> one search each morning. Changing the filters in the account is optional.
- **Without a CV** (client request 2026-12-23): the checkbox "Continue without a CV" under the CV field shows job titles (at most 4, with eight common ones to tap) and filters instead (`components/jobs/NoCvFields.tsx`). An account without a search shows the same checkbox. How it works:
  - The titles are `ownTitles`; `cv_updated_at` stays empty. "Can we search?" is `hasSearch()` in the code and the column `has_search` in the database (worked out by the database itself): at least one job title.
  - Nothing is stored before the address is proved: the browser sends the choices together with the code to `/api/account`. A person who already has an account keeps the CV profile and gets the new titles and filters.
  - The AI has other instructions (`searchSystem` in `lib/jobs/ai.ts`): it can't check requirements, so it does not lower the score for them, and "Keep in mind" names the most important ones.
  - A CV can be added later. Then the own titles, places and filters stay.
- Two groups of job titles (client request 2026-12-23): `titles` (the AI chose them from the CV) and `ownTitles` (the person added them, in the sign-up as a free wish or in the account, at most 4). Both are searched and take turns. After a change of the search, the next run looks back 14 days again (`changedAt`).
- Languages: only Swedish and English. The explanations have the language of the page where the person signed up.
- Ads: the open JobSearch API of Arbetsförmedlingen (no key). One search per job title. Hard rules (deadline, driving licence, experience, hours, town) run before the AI. At most 40 ads per person and run go to the AI.
- AI: Claude Haiku 5.5. Score 1-10; only 7 or higher is shown, at most five. The code accepts only ads that were sent to the AI.
- Cost guards: 5 USD per month in `chat_spend` under the key `jobs:YYYY-MM` (apart from Sewa's 10 USD), 5 sign-ups per IP and day, 20 people (`JOBS_MAX_USERS`), and no search for people who have not opened their page for 45 days.
- The personal link is signed (`lib/jobs/links.ts`). The code is after `#`, so it is never in a server log. It signs the person in.
- Privacy: the CV is never stored. The AI does not get the email address. Everything is deleted with one button, after 6 months without a visit, or after 2 days if the link is never used.
- Daily emails: only when there is a new match. They hold the jobs, why they fit, and the personal link (client request 2026-12-23). The person chooses how often: every day, once a week, or never. See "Emails".
- Daily run: Vercel Cron calls `/api/jobs/daily` at 07:00 and 08:00 UTC. Only the run at 09:xx Swedish time works (on Hobby any time between 09:00 and 09:59). `?now=1` runs at once. If something fails, Salar gets a Telegram message with numbers only. The next run looks further back, so no ad is lost.

### Accounts

Client request 2026-12-23: a person can sign up, sign in, and has an own page. One account = one row in `job_users`. It can exist without a CV.

- Pages: `/sv/konto/logga-in`, `/sv/konto/skapa`, `/sv/konto` (English: `/account/sign-in`, `/account/sign-up`, `/account`). `noindex`, not in the sitemap, closed together with Job matching. Code: `lib/account/`, `app/api/account/route.ts`, `app/api/jobs/me/route.ts`, `app/api/jobs/cv/route.ts`, `components/account/`. Database: `supabase/migrations/20261224000000_accounts.sql`.
- **Run the migration before the deployment.** It only adds things, so the old website keeps working while it runs.
- Sign-in without a password: a code of six digits by email. It works for ten minutes, one time, with five tries. The database holds only keyed hashes of the address and of the code. The answer is the same for every address, so nobody can find out who has an account.
- Limits per day: 15 codes per IP, 8 per email address, 250 in total (Gmail sends at most 500 emails a day).
- Session: a random value in an `HttpOnly` cookie, 60 days, renewed when it is used. The database holds only its hash. A second cookie (`saliway-in`) only tells the header to show "Your account". Both are necessary cookies, so no cookie banner is needed. The privacy text names them.
- "Sign out everywhere" ends all sessions and makes the links in old emails stop working. "Unsubscribe" in old emails always works.
- The account has five parts: overview (one next step), jobs (status, note, day of the application, own jobs, calendar file, list for the activity report), search, CV and profile, settings.
- A new CV replaces what the AI read in the old one. The person's own titles, wish, places and filters stay. At most 5 CVs a day.
- "Search now" is shown only after a changed search, once a day, because each search costs money.
- Only people with a search (a CV or own job titles) take one of the places in the test (`JOBS_MAX_USERS`).

### Emails

Code: `lib/mail/send.ts` (how they are sent), `lib/mail/layout.ts` (how they look), `lib/jobs/mail.ts` (what they say). Three emails: the sign-in code, the welcome (once, when a person proves the address for the first time; client request 2026-12-23), and the jobs.

- Measured on 2026-12-23 with mail-tester.com: SPF, DKIM and DMARC pass, and the content costs no points any more. The score still moves between 8.7 and 9.5, because Gmail sends from shared servers: some of them are on a blocklist, and a free sender address costs up to one point. We cannot change that. Emails can still land in spam, because `hello.saliway@gmail.com` is new and has no reputation, and because links to free addresses such as `vercel.app` are often used for phishing.
- What the code does about it: the code email holds no link and no picture; the logo travels inside the welcome email, and the short emails show the name as text (a picture in a short email costs points); every email has a real text version, says who we are and why it came; the code page asks people to mark the email as "Not spam"; the welcome email asks them to add the address to their contacts.
- **The lasting fix is an own domain.** Then: (1) add the domain in Resend and put its SPF, DKIM and DMARC records in the DNS, (2) set `RESEND_FROM` to an address on that domain, for example `Saliway <hej@saliway.se>`, (3) set `NEXT_PUBLIC_SITE_URL` to the domain, (4) deploy. No code changes: an own domain in `RESEND_FROM` is used first, and Gmail is the reserve. Resend's free plan sends at most 100 emails a day.
- **No hidden text fields against spam.** On 2026-12-23 a phone filled the hidden field `website`, the server took the person for a script, answered "sent" and sent nothing. The account forms have no such field now (the daily limits protect them), and the contact form has a hidden checkbox. The website never says "sent" when nothing was sent.
- People can answer the emails. The answers go to `GMAIL_USER`, so somebody must read that inbox.

Before the public launch:

- Swedish law (1993:440, section 6) forbids taking payment from job seekers for job placement. The service is free. Ask a lawyer before anyone pays.
- Vercel's Hobby plan is for non-commercial use only. Move to Pro or to another host.
- Privacy text checked by someone who knows GDPR, and the draft texts approved.
