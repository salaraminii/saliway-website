// Sign-in codes: six digits by email, valid for ten minutes, five tries (supabase/migrations/20261224000000_accounts.sql).
// The database holds only keyed hashes of the address and of the code. Server only.
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { derivedKey } from '@/lib/jobs/links';
import { parseEmail } from '@/lib/jobs/validate';
import { db } from '@/lib/sali/db';

const mac = (text: string) => createHmac('sha256', derivedKey('saliway-account-v1')).update(text).digest('base64url');
const emailHash = (email: string) => mac(`email|${email}`);
const codeHash = (email: string, code: string) => mac(`code|${email}|${code}`);

function server() {
  const supabase = db();
  if (!supabase) throw new Error('Supabase is not configured');
  return supabase;
}

/** A new code, or null when the last one is less than a minute old (that one still works). */
export async function newCode(email: string): Promise<string | null> {
  const code = String(randomInt(1_000_000)).padStart(6, '0');
  const { data, error } = await server().rpc('account_put_code', { p_email_hash: emailHash(email), p_code_hash: codeHash(email, code) });
  if (error) throw new Error(`Save code: ${error.message}`);
  return data === true ? code : null;
}

/** After an email that could not be sent, so the person can try again at once. */
export async function dropCode(email: string): Promise<void> {
  const { error } = await server().from('account_codes').delete().eq('email_hash', emailHash(email));
  if (error) console.error('[account] Drop code:', error.message);
}

/** True once for the right code. Each call counts as one try. */
export async function tryCode(email: string, code: unknown): Promise<boolean> {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return false;
  const { data, error } = await server().rpc('account_try_code', { p_email_hash: emailHash(email), p_code_hash: codeHash(email, code) });
  if (error) throw new Error(`Try code: ${error.message}`);
  return data === true;
}

const TICKET_MS = 15 * 60_000;

/** Proof that this browser just gave the right code for an address without an account, so it can create one. */
export function makeTicket(email: string): string {
  const body = Buffer.from(JSON.stringify([email, Date.now() + TICKET_MS])).toString('base64url');
  return `${body}.${mac(`ticket|${body}`)}`;
}

export function readTicket(ticket: unknown): string | null {
  if (typeof ticket !== 'string' || ticket.length > 1000) return null;
  const [body, signature] = ticket.split('.');
  if (!body || !signature) return null;
  const good = Buffer.from(mac(`ticket|${body}`));
  const got = Buffer.from(signature);
  if (good.length !== got.length || !timingSafeEqual(good, got)) return null;
  const [email, until] = JSON.parse(Buffer.from(body, 'base64url').toString()) as [string, number];
  return until > Date.now() ? parseEmail(email) : null;
}
