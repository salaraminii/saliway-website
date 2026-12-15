// Contact form guard (audit 2026-12-15, S-01): at most a few sent forms per IP address per day,
// so a script can't fill Salar's inbox or use up the monthly email quota. Server only.
// Same counter as Sali's IP limit (supabase/migrations/20261210000000_sali_guards.sql): only a hashed code
// is stored, never the IP itself, and the counts are deleted after one day. The "form:" prefix keeps the
// form's codes apart from the chat's, so each has its own limit.
import { headers } from 'next/headers';
import { countIpUse, hashIp } from './sali/guards';

export const MAX_FORMS_PER_IP_PER_DAY = 5;

/** False when this IP has already sent the form MAX_FORMS_PER_IP_PER_DAY times today. */
export async function takeFormSlot(): Promise<boolean> {
  const h = await headers();
  // Vercel sets x-forwarded-for to the visitor's address (same reading as app/api/chat/route.ts).
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown';
  const result = await countIpUse(hashIp(`form:${ip}`), MAX_FORMS_PER_IP_PER_DAY);
  // Fail open: if the counter can't be reached, a lost customer request is worse than some spam.
  return result !== 'limit';
}
