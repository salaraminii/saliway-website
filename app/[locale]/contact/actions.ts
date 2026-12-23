'use server';

import { validateConsultation, type FormState } from '@/lib/consultation';
import { saveRequest } from '@/lib/store';
import { sendNotification } from '@/lib/notify';
import { after } from 'next/server';
import { sendRequestAlert } from '@/lib/report';
import { takeFormSlot } from '@/lib/form-limit';

/**
 * Handles the consultation form (client-brief.md, sections 12 and 13).
 * Order: validate -> daily limit per IP -> save in the database and send the email (in parallel).
 * If one of the two fails, the request is still kept by the other one.
 * Only when both fail does the visitor see the error message.
 */
export async function submitConsultation(_prev: FormState, formData: FormData): Promise<FormState> {
  // Honeypot: real visitors never tick this hidden box. If it happens anyway, the visitor sees that nothing was sent.
  if (formData.get('extra-check') !== null) {
    console.warn('[consultation] The hidden box was ticked; request not sent.');
    return { status: 'failed', errors: {} };
  }

  const { data, errors } = validateConsultation(formData);
  if (!data) return { status: 'invalid', errors };

  // At most 5 sent forms per IP address a day (lib/form-limit.ts). Only valid forms are counted.
  // Over the limit the visitor sees the normal "try again later" message, with LinkedIn as another way.
  if (!(await takeFormSlot())) {
    console.warn('[consultation] Daily form limit reached for one IP address; request not sent.');
    return { status: 'failed', errors: {} };
  }

  // Independent of each other, so both run at the same time.
  const [stored, notified] = await Promise.all([saveRequest(data), sendNotification(data)]);

  if (stored === 'saved' || notified === 'sent') {
    // Telegram alert to Salar without personal data, after the visitor already has the answer.
    after(() => sendRequestAlert(data));
    return { status: 'success', errors: {} };
  }

  // Local development without Supabase and Resend: show the request in the terminal.
  if (
    process.env.NODE_ENV !== 'production' &&
    stored === 'not-configured' &&
    notified === 'not-configured'
  ) {
    console.info('[consultation] DEV ONLY - not stored, Supabase and Resend are not configured:', data);
    return { status: 'success', errors: {} };
  }

  console.error('[consultation] Request lost: database =', stored, ', email =', notified);
  return { status: 'failed', errors: {} };
}
