// Sends every email of the website's accounts and Job matching. Server only.
//   Own domain: RESEND_API_KEY + RESEND_FROM with an address on a domain that is verified in Resend. Used first, because
//               only an own domain builds a reputation that keeps the emails in the inbox (docs/PROJECT-NOTES.md, "Emails").
//   Gmail:      GMAIL_USER + GMAIL_APP_PASSWORD. Free, no own domain, at most 500 emails a day. Also the reserve.
import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { LOGO, LOGO_PNG_BASE64 } from './logo';

export type MailResult = 'sent' | 'failed' | 'not-configured';
export type Mail = { to: string; subject: string; text: string; html: string; headers?: Record<string, string> };

/** Resend's own test address reaches only the account owner, so it does not count as a sender. */
const ownDomain = () => {
  const from = process.env.RESEND_FROM;
  return process.env.RESEND_API_KEY && from && !/@resend\.dev>?$/.test(from.trim()) ? from.trim() : null;
};
const gmail = () => {
  const user = process.env.GMAIL_USER;
  // Google shows the app password in groups of four letters.
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '');
  return user && pass ? { user, pass } : null;
};

/** The address that people see and can answer to. */
export const senderAddress = (): string | null => ownDomain()?.match(/<([^>]+)>$/)?.[1] ?? ownDomain() ?? gmail()?.user ?? null;

async function viaResend(from: string, mail: Mail): Promise<boolean> {
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from,
    ...mail,
    ...(gmail() ? { replyTo: gmail()!.user } : {}),
    attachments: [{ filename: 'saliway.png', content: LOGO_PNG_BASE64, contentId: LOGO.cid, contentType: 'image/png' }],
  });
  if (error) console.error('[mail] Resend failed:', error.message);
  return !error;
}

async function viaGmail(auth: { user: string; pass: string }, mail: Mail): Promise<boolean> {
  try {
    const transport = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth });
    await transport.sendMail({
      from: { name: 'Saliway', address: auth.user },
      ...mail,
      attachments: [
        { filename: 'saliway.png', content: LOGO_PNG_BASE64, encoding: 'base64', cid: LOGO.cid, contentType: 'image/png', contentDisposition: 'inline' },
      ],
    });
    return true;
  } catch (err) {
    // The error text of a mail server can hold the address, so only the code is logged.
    console.error('[mail] Gmail failed:', (err as { code?: string })?.code ?? 'unknown');
    return false;
  }
}

export async function sendMail(mail: Mail): Promise<MailResult> {
  const from = ownDomain();
  const auth = gmail();
  if (from && (await viaResend(from, mail).catch(() => false))) return 'sent';
  if (auth && (await viaGmail(auth, mail))) return 'sent';
  if (from || auth) return 'failed';
  if (!process.env.VERCEL_ENV) {
    console.info(`[mail] DEV ONLY - email not configured. To: ${mail.to}\nSubject: ${mail.subject}\n${mail.text}`);
    return 'sent';
  }
  return 'not-configured';
}
