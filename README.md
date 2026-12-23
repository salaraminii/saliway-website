# Saliway – AI automation consultancy website with AI chat assistant

**Live site:** [saliway-website.vercel.app](https://saliway-website.vercel.app)

![Saliway home page](docs/screenshot.jpg)

Saliway works with AI: automations, assistants and websites, for every type of client.
This repository contains the company website and **Sali**, an AI assistant
that answers visitor questions on the website and in Telegram.

## Features

- Two languages: Swedish (default) and English, with `next-intl`.
- Consultation request form. The server saves each request in Supabase and
  sends an email with Resend at the same time. If one fails, the other keeps
  the request.
- **Sali, the AI chat assistant** (Anthropic Claude API):
  - knows only the approved website texts,
  - has cost guards: messages per conversation, per IP per day, and a monthly budget,
  - stores no conversation text on the server (only counters and hashed IPs).
- **Telegram bot** ([@Saliway_bot](https://t.me/Saliway_bot)) with the same
  model, prompt and guards as the website chat.
- **Morning report**: a Vercel Cron job sends daily numbers to email and Telegram.
- **Job matching** (test, closed in production until it is switched on): compares a CV with
  new job ads on Platsbanken each morning and shows the best matches with a reason.
- GDPR: request data is deleted after 12 months by a nightly database job.
- Content checks: a script makes sure both languages have the same keys and
  that texts follow the style rules (short sentences, no hype words).
- SEO: canonical URLs, hreflang, sitemap, one JSON-LD graph per page, a share image per page and `llms.txt`.
- Security: a strict Content Security Policy with script hashes, made by a two-step build (`scripts/build.mjs`).

## Tech stack

| Part | Tool |
|---|---|
| Framework | Next.js 16 (App Router), React, TypeScript |
| Languages | next-intl (`/sv`, `/en`) |
| Styling | Tailwind CSS 4 |
| Database | Supabase (EU), pg_cron |
| Email | Resend |
| AI | Anthropic Claude API |
| Messaging | Telegram Bot API |
| Hosting | Vercel (region `dub1`), Vercel Cron |

## Project structure

```
app/[locale]/   pages
app/api/        form, chat, Telegram webhook and report routes
lib/sali/       AI assistant: prompt, engine, guards, Telegram store
messages/       all texts (sv.json, en.json)
supabase/       SQL migrations (retention, chat guards, Telegram)
scripts/        content checks and draft export
docs/           project notes and decisions
```

## Run locally

```bash
npm install
cp .env.example .env.local   # add the keys you have
npm run dev                  # http://localhost:3000 -> /sv
```

Without Supabase and Resend keys, the form still works in development.
The request is printed in the terminal.

Checks:

```bash
npm run lint
npm run typecheck
npm run check:content
```

More details (deploy steps, decisions, chat and Telegram setup):
[docs/PROJECT-NOTES.md](docs/PROJECT-NOTES.md).

## About this project

Saliway is my own company. I designed and built this site and the Sali
assistant. I used AI coding assistants (Claude, ChatGPT) to write much of
the code. I wrote the specifications, tested each change and deployed the site.

Author: [Salar Amini](https://www.linkedin.com/in/salar-amini/)
