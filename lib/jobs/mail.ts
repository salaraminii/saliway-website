// Emails for Job matching. Server only.
//   Gmail (GMAIL_USER + GMAIL_APP_PASSWORD): free, no own domain needed, at most 500 emails a day.
//   Resend: used when Gmail is not set. Without an own domain, Resend only delivers to the account owner.
// The daily email holds a number and a link, never job titles or profile data.
import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import en from '@/messages/en.json';
import sv from '@/messages/sv.json';
import { pageLink, stopLink } from './links';
import type { JobUser } from './store';

const TEXTS = { sv: sv.jobs.mail, en: en.jobs.mail };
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

function compose(subject: string, intro: string, button: string, link: string, footer: string) {
  return {
    subject,
    text: `${intro}\n\n${button}: ${link}\n\n${footer}`,
    html:
      `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;max-width:520px">` +
      `<p>${escape(intro)}</p><p><a href="${escape(link)}"><strong>${escape(button)}</strong></a></p>` +
      `<p style="font-size:13px">${escape(footer)}</p></div>`,
  };
}

export function sendLinkMail(user: JobUser): Promise<MailResult> {
  const t = TEXTS[user.locale];
  const link = pageLink(user.locale, user.id, user.linkVersion);
  return send({ to: user.email, ...compose(t.linkSubject, t.linkIntro, t.linkButton, link, t.linkFooter) });
}

export function sendDailyMail(user: JobUser, count: number): Promise<MailResult> {
  const t = TEXTS[user.locale];
  const link = pageLink(user.locale, user.id, user.linkVersion);
  const subject = count === 1 ? t.dailySubjectOne : t.dailySubject.replace('{count}', String(count));
  return send({
    to: user.email,
    ...compose(subject, t.dailyIntro, t.dailyButton, link, t.dailyFooter),
    headers: {
      'List-Unsubscribe': `<${stopLink(user.id, user.linkVersion)}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  });
}
