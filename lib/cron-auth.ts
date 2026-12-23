// Vercel Cron sends "Authorization: Bearer $CRON_SECRET". Nobody else can start the cron routes. Server only.
import { timingSafeEqual } from 'node:crypto';

export function cronAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  const got = request.headers.get('authorization');
  if (!secret || !got) return false;
  const a = Buffer.from(`Bearer ${secret}`);
  const b = Buffer.from(got);
  return a.length === b.length && timingSafeEqual(a, b);
}
