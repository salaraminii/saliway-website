// "Send me a code", for the sign-in pages and for the sign-up with a CV. Server only.
import type { AppLocale } from '@/i18n/routing';
import { takeDailySlot, takeJobsSlot } from '@/lib/jobs/config';
import { sendCodeMail } from '@/lib/jobs/mail';
import { dropCode, newCode } from './codes';

/** Gmail sends at most 500 emails a day, and the daily job emails need room too. */
const CODES_PER_DAY = 250;
const CODES_PER_EMAIL = 8;
const CODES_PER_IP = 15;

export async function sendCode(request: Request, email: string, locale: AppLocale): Promise<'ok' | 'limit' | 'unavailable'> {
  if (!(await takeJobsSlot(request, 'account-code', CODES_PER_IP))) return 'limit';
  if (!(await takeDailySlot(`account-code-to:${email}`, CODES_PER_EMAIL))) return 'limit';
  if (!(await takeDailySlot('account-code-all', CODES_PER_DAY))) return 'unavailable';
  const code = await newCode(email);
  // Null: a code was sent less than a minute ago, and it still works.
  if (code && (await sendCodeMail(email, code, locale)) !== 'sent') {
    await dropCode(email);
    return 'unavailable';
  }
  return 'ok';
}
