// Emails for Job matching. Server only.
//   Gmail (GMAIL_USER + GMAIL_APP_PASSWORD): free, no own domain needed, at most 500 emails a day.
//   Resend: used when Gmail is not set. Without an own domain, Resend only delivers to the account owner.
// The daily email holds the new jobs, why they fit, and the link to the personal page (client request 2026-12-23).
import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import en from '@/messages/en.json';
import sv from '@/messages/sv.json';
import type { Scored } from './ai';
import { pageLink, stopLink } from './links';
import type { JobUser } from './store';

const TEXTS = { sv: sv.jobs.mail, en: en.jobs.mail };
const PAGE = { sv: sv.jobs.page, en: en.jobs.page };
export type MailResult = 'sent' | 'failed' | 'not-configured';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

type Mail = { to: string; subject: string; text: string; html: string; headers?: Record<string, string> };

async function send(mail: Mail): Promise<MailResult> {
  const user = process.env.GMAIL_USER;
  // Google shows the app password in groups of four letters.
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '');
  try {
    if (user && pass) {
      const transport = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass } });
      await transport.sendMail({ from: { name: 'Saliway', address: user }, ...mail });
      return 'sent';
    }
    const key = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM;
    if (key && from) {
      const { error } = await new Resend(key).emails.send({ from, ...mail });
      if (!error) return 'sent';
      console.error('[jobs] Resend failed:', error.message);
      return 'failed';
    }
  } catch (err) {
    // The error text of a mail server can hold the address, so only the code is logged.
    console.error('[jobs] Email failed:', (err as { code?: string })?.code ?? 'unknown');
    return 'failed';
  }
  if (!process.env.VERCEL_ENV) {
    console.info(`[jobs] DEV ONLY - email not configured. To: ${mail.to}\n${mail.text}`);
    return 'sent';
  }
  return 'not-configured';
}

type JobText = { text: string; html: string };

/** One job in the daily email. All values come from the ad or the AI, so every one of them is escaped. */
function jobText(m: Scored, locale: JobUser['locale'], lang: JobUser['lang']): JobText {
  const p = PAGE[locale];
  const deadline =
    m.ad.deadline &&
    p.deadline.replace(
      '{day}',
      new Date(`${m.ad.deadline}T12:00:00Z`).toLocaleDateString(locale === 'sv' ? 'sv-SE' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }),
    );
  const place = m.ad.municipality || m.ad.city;
  const facts = [m.ad.employer, place, p.swedish[m.swedish], p.workplace[m.workplace]].filter(Boolean).join(' · ');
  const rtl = lang === 'fa' || lang === 'ar' || lang === 'ckb';
  // Email programs ignore dir="auto" now and then, so the direction is written out.
  const note = (label: string, value: string) =>
    value &&
    `<p style="margin:10px 0 0;font-size:13px"><strong>${escape(label)}</strong></p>` +
      `<p lang="${lang}" dir="${rtl ? 'rtl' : 'ltr'}" style="margin:0;text-align:${rtl ? 'right' : 'left'}">${escape(value)}</p>`;
  return {
    text: [m.ad.headline, facts, `${p.why}: ${m.reason}`, m.gap && `${p.gap}: ${m.gap}`, deadline, m.ad.url].filter(Boolean).join('\n'),
    html:
      `<div style="border-top:1px solid;padding:18px 0">` +
      `<p style="margin:0;font-size:18px"><strong>${escape(m.ad.headline)}</strong></p>` +
      `<p style="margin:2px 0 0;font-size:14px">${escape(facts)}</p>` +
      note(p.why, m.reason) +
      note(p.gap, m.gap) +
      (deadline ? `<p style="margin:10px 0 0">${escape(deadline)}</p>` : '') +
      `<p style="margin:10px 0 0"><a href="${escape(m.ad.url)}">${escape(p.open)}</a></p></div>`,
  };
}

function compose(subject: string, intro: string, button: string, link: string, footer: string, jobs: JobText[] = []) {
  const list = jobs.map((j) => `\n\n${j.text}`).join('');
  return {
    subject,
    text: `${intro}${list}\n\n${button}: ${link}\n\n${footer}`,
    html:
      `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;max-width:520px">` +
      `<p>${escape(intro)}</p>${jobs.map((j) => j.html).join('')}<p><a href="${escape(link)}"><strong>${escape(button)}</strong></a></p>` +
      `<p style="font-size:13px">${escape(footer)}</p></div>`,
  };
}

export function sendLinkMail(user: JobUser): Promise<MailResult> {
  const t = TEXTS[user.locale];
  const link = pageLink(user.locale, user.id, user.linkVersion);
  return send({ to: user.email, ...compose(t.linkSubject, t.linkIntro, t.linkButton, link, t.linkFooter) });
}

export function sendDailyMail(user: JobUser, matches: Scored[]): Promise<MailResult> {
  const t = TEXTS[user.locale];
  const link = pageLink(user.locale, user.id, user.linkVersion);
  const subject = matches.length === 1 ? t.dailySubjectOne : t.dailySubject.replace('{count}', String(matches.length));
  const jobs = matches.map((m) => jobText(m, user.locale, user.lang));
  return send({
    to: user.email,
    ...compose(subject, t.dailyIntro, t.dailyButton, link, t.dailyFooter, jobs),
    headers: {
      'List-Unsubscribe': `<${stopLink(user.id, user.linkVersion)}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  });
}
