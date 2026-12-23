// Accounts: sign in, create an account and sign out. No passwords: a code by email, or the personal link in our emails.
// Asking for a code gives the same answer for every address, so nobody can find out who has an account.
import { dropCode, makeTicket, newCode, readTicket, tryCode } from '@/lib/account/codes';
import { endSession, startSession } from '@/lib/account/session';
import { jobsEnabled, json, sameOrigin, takeDailySlot, takeJobsSlot } from '@/lib/jobs/config';
import { readCode } from '@/lib/jobs/links';
import { sendCodeMail } from '@/lib/jobs/mail';
import { confirmUser, countAccounts, createAccount, userByEmail, userById } from '@/lib/jobs/store';
import { JOB_LIMITS } from '@/lib/jobs/types';
import { clean, parseEmail } from '@/lib/jobs/validate';

export const runtime = 'nodejs';
export const maxDuration = 30;

/** Gmail sends at most 500 emails a day, and the daily job emails need room too. */
const CODES_PER_DAY = 250;
const CODES_PER_EMAIL = 8;
const MAX_ACCOUNTS = 1000;

export async function POST(request: Request): Promise<Response> {
  if (!jobsEnabled()) return json({ error: 'closed' }, 404);
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: 'bad-request' }, 400);
  }
  const locale = body?.locale === 'en' ? ('en' as const) : ('sv' as const);

  const create = async (email: string) => {
    if ((await countAccounts()) >= MAX_ACCOUNTS) return json({ error: 'full' }, 409);
    const user = (await createAccount(email, clean(body.name, JOB_LIMITS.name), locale)) ?? (await userByEmail(email));
    if (!user) return json({ error: 'unavailable' }, 502);
    await startSession(user.id);
    return json({ ok: true });
  };

  try {
    switch (body?.action) {
      case 'code': {
        // Hidden field that only scripts fill in.
        if (body.website) return json({ ok: true });
        const email = parseEmail(body.email);
        if (!email) return json({ error: 'email' }, 400);
        if (!(await takeJobsSlot(request, 'account-code', 15))) return json({ error: 'limit' }, 429);
        if (!(await takeDailySlot(`account-code-to:${email}`, CODES_PER_EMAIL))) return json({ error: 'limit' }, 429);
        if (!(await takeDailySlot('account-code-all', CODES_PER_DAY))) return json({ error: 'unavailable' }, 503);
        const code = await newCode(email);
        // Null: a code was sent less than a minute ago, and it still works.
        if (code && (await sendCodeMail(email, code, locale)) !== 'sent') {
          await dropCode(email);
          return json({ error: 'unavailable' }, 502);
        }
        return json({ ok: true });
      }
      case 'verify': {
        const email = parseEmail(body.email);
        if (!email) return json({ error: 'email' }, 400);
        if (!(await takeJobsSlot(request, 'account-verify', 60))) return json({ error: 'limit' }, 429);
        if (!(await tryCode(email, body.code))) return json({ error: 'code' }, 400);
        const user = await userByEmail(email);
        if (user) {
          await confirmUser(user.id);
          await startSession(user.id);
          return json({ ok: true });
        }
        // No account yet. The person says yes to one first, unless the sign-up form already asked.
        return body.consent === true ? create(email) : json({ ticket: makeTicket(email) });
      }
      case 'create': {
        const email = readTicket(body.ticket);
        if (!email) return json({ error: 'expired' }, 400);
        if (body.consent !== true) return json({ error: 'consent' }, 400);
        return create(email);
      }
      // The personal link from an email (lib/jobs/links.ts). It proves the address in the same way as a code.
      case 'link': {
        const code = readCode('page', body.k);
        const user = code && (await userById(code.id, code.version));
        if (!user) return json({ error: 'link' }, 401);
        await confirmUser(user.id);
        await startSession(user.id);
        return json({ ok: true });
      }
      case 'sign-out':
        await endSession();
        return json({ ok: true });
      default:
        return json({ error: 'bad-request' }, 400);
    }
  } catch (err) {
    console.error('[account] Failed:', err instanceof Error ? err.message.slice(0, 200) : 'unknown');
    return json({ error: 'unavailable' }, 502);
  }
}
