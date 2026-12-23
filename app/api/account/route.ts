// Accounts: sign in, create an account and sign out. No passwords: a code by email, or the personal link in our emails.
// Asking for a code gives the same answer for every address, so nobody can find out who has an account.
import { after } from 'next/server';
import { makeTicket, readTicket, tryCode } from '@/lib/account/codes';
import { sendCode } from '@/lib/account/send-code';
import { endSession, startSession } from '@/lib/account/session';
import { jobsEnabled, json, maxUsers, sameOrigin, takeJobsSlot } from '@/lib/jobs/config';
import { readCode } from '@/lib/jobs/links';
import { sendWelcomeMail } from '@/lib/jobs/mail';
import { applyOwnSearch, confirmUser, countAccounts, countUsers, createAccount, userByEmail, userById, type JobUser } from '@/lib/jobs/store';
import { hasSearch, JOB_LIMITS, type OwnSearch } from '@/lib/jobs/types';
import { clean, parseEmail, parseOwnSearch } from '@/lib/jobs/validate';

export const runtime = 'nodejs';
export const maxDuration = 30;

const MAX_ACCOUNTS = 1000;

/** Sent after the answer, so nobody waits for it. If it fails, the account works anyway. */
const welcome = (user: JobUser) =>
  after(async () => {
    const result = await sendWelcomeMail(user);
    if (result !== 'sent') console.error('[account] Welcome email:', result);
  });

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

  /** A new search takes a place in the test. If the last place went in the meantime, the account opens without a search. */
  const placeFor = async (search: OwnSearch | null) => (search && (await countUsers()) < maxUsers() ? search : null);

  const create = async (email: string, search: OwnSearch | null = null) => {
    if ((await countAccounts()) >= MAX_ACCOUNTS) return json({ error: 'full' }, 409);
    const made = await createAccount(email, clean(body.name, JOB_LIMITS.name), locale, await placeFor(search));
    const user = made ?? (await userByEmail(email));
    if (!user) return json({ error: 'unavailable' }, 502);
    await startSession(user.id);
    if (made) welcome(made);
    return json({ ok: true });
  };

  try {
    switch (body?.action) {
      case 'code': {
        const email = parseEmail(body.email);
        if (!email) return json({ error: 'email' }, 400);
        const result = await sendCode(request, email, locale);
        if (result !== 'ok') return json({ error: result }, result === 'limit' ? 429 : 502);
        return json({ ok: true });
      }
      case 'verify': {
        const email = parseEmail(body.email);
        if (!email) return json({ error: 'email' }, 400);
        if (!(await takeJobsSlot(request, 'account-verify', 60))) return json({ error: 'limit' }, 429);
        if (!(await tryCode(email, body.code))) return json({ error: 'code' }, 400);
        // Only from the sign-up without a CV: the job titles and filters that the person chose there.
        const search = body.consent === true ? parseOwnSearch(body.search) : null;
        const user = await userByEmail(email);
        if (user) {
          const allowed = hasSearch(user.profile) ? search : await placeFor(search);
          if (allowed) await applyOwnSearch(user, allowed, locale);
          const firstTime = await confirmUser(user.id);
          await startSession(user.id);
          if (firstTime) welcome((await userByEmail(email)) ?? user);
          return json({ ok: true });
        }
        // No account yet. The person says yes to one first, unless the sign-up form already asked.
        return body.consent === true ? create(email, search) : json({ ticket: makeTicket(email) });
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
        const firstTime = await confirmUser(user.id);
        await startSession(user.id);
        if (firstTime) welcome(user);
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
