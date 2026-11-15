// Sends the email notification about a new request with Resend. Server only.
import { Resend } from 'resend';
import sv from '@/messages/sv.json';
import type { ConsultationRequest } from './consultation';

export type NotifyResult = 'sent' | 'failed' | 'not-configured';

export async function sendNotification(req: ConsultationRequest): Promise<NotifyResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  const to = process.env.NOTIFY_EMAIL;
  if (!apiKey || !from || !to) return 'not-configured';

  // Internal email to Salar. Field names are the form labels.
  const f = sv.contact.form;
  const text = [
    `${f.name}: ${req.name}`,
    `${f.email}: ${req.email}`,
    `${f.company}: ${req.company ?? '-'}`,
    `${f.companySize}: ${req.companySize ?? '-'}`,
    `locale: ${req.locale}`,
    '',
    f.message,
    req.message,
  ].join('\n');

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: req.email,
      subject: `Saliway – ${req.name}`,
      text,
    });
    if (error) {
      console.error('[consultation] Resend failed:', error.message);
      return 'failed';
    }
    return 'sent';
  } catch (err) {
    console.error('[consultation] Resend error:', err instanceof Error ? err.message : err);
    return 'failed';
  }
}
