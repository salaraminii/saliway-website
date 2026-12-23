// The signed-in browser. Server only (route handlers).
//   session cookie: a random value that scripts can't read. The database holds only its hash.
//   hint cookie:    "1", readable, so the static header can show "Your account" instead of "Sign in". It gives no access.
import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { userByIdOnly, type JobUser } from '@/lib/jobs/store';
import { db } from '@/lib/sali/db';
import { HINT_COOKIE } from './hint';

const ON_VERCEL = Boolean(process.env.VERCEL_ENV);
/** "__Host-": the browser accepts it only over HTTPS, from this exact host. */
const COOKIE = ON_VERCEL ? '__Host-saliway' : 'saliway';
const DAYS = 60;
const DAY_MS = 86_400_000;

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

function table() {
  const supabase = db();
  if (!supabase) throw new Error('Supabase is not configured');
  return supabase.from('account_sessions');
}

async function setCookies(token: string) {
  const store = await cookies();
  const options = { path: '/', sameSite: 'lax', secure: ON_VERCEL, maxAge: DAYS * 86_400 } as const;
  store.set(COOKIE, token, { ...options, httpOnly: true });
  store.set(HINT_COOKIE, '1', options);
}

async function clearCookies() {
  const store = await cookies();
  const options = { path: '/', sameSite: 'lax', secure: ON_VERCEL, maxAge: 0 } as const;
  store.set(COOKIE, '', { ...options, httpOnly: true });
  store.set(HINT_COOKIE, '', options);
}

/** One session per browser: a new sign-in replaces the old one, also when the person opens the link in a new email. */
export async function startSession(userId: string): Promise<void> {
  const old = (await cookies()).get(COOKIE)?.value;
  if (old) await table().delete().eq('token_hash', hash(old));
  const token = randomBytes(32).toString('base64url');
  const { error } = await table().insert({
    token_hash: hash(token),
    user_id: userId,
    expires_at: new Date(Date.now() + DAYS * DAY_MS).toISOString(),
  });
  if (error) throw new Error(`Start session: ${error.message}`);
  await setCookies(token);
}

/** The signed-in person, or null. An open session gets 60 new days, at most once a day. */
export async function currentUser(): Promise<JobUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const { data, error } = await table().select('user_id,last_used_at').eq('token_hash', hash(token)).gt('expires_at', new Date().toISOString()).maybeSingle();
  if (error) throw new Error(`Read session: ${error.message}`);
  const user = data ? await userByIdOnly(String(data.user_id)) : null;
  if (!user) {
    await clearCookies();
    return null;
  }
  if (Date.now() - Date.parse(String(data!.last_used_at)) > DAY_MS) {
    const now = Date.now();
    const { error: renewError } = await table()
      .update({ last_used_at: new Date(now).toISOString(), expires_at: new Date(now + DAYS * DAY_MS).toISOString() })
      .eq('token_hash', hash(token));
    if (renewError) console.error('[account] Renew session:', renewError.message);
    else await setCookies(token);
  }
  return user;
}

/** Signs out this browser. */
export async function endSession(): Promise<void> {
  const token = (await cookies()).get(COOKIE)?.value;
  await clearCookies();
  if (!token) return;
  const { error } = await table().delete().eq('token_hash', hash(token));
  if (error) throw new Error(`End session: ${error.message}`);
}

/** Signs out every browser of this person. */
export async function endAllSessions(userId: string): Promise<void> {
  await clearCookies();
  const { error } = await table().delete().eq('user_id', userId);
  if (error) throw new Error(`End sessions: ${error.message}`);
}
