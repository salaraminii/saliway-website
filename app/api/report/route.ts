// The Morning report (GLOSSARY.md), started by Vercel Cron (vercel.json) at 06:00 and 07:00 UTC.
// Only the run that lands at 08:xx Swedish time sends, so the report follows summer and winter time.
// Vercel sends "Authorization: Bearer $CRON_SECRET"; nobody else can start it.
import { timingSafeEqual } from 'node:crypto';
import { claimReport, sendMorningReport, yesterdayInSweden } from '@/lib/report';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  const got = request.headers.get('authorization');
  if (!secret || !got) return false;
  const a = Buffer.from(`Bearer ${secret}`);
  const b = Buffer.from(got);
  return a.length === b.length && timingSafeEqual(a, b);
}

const swedishHour = (d: Date) =>
  Number(d.toLocaleString('sv-SE', { hour: '2-digit', hour12: false, timeZone: 'Europe/Stockholm' }));

export async function GET(request: Request): Promise<Response> {
  if (!authorized(request)) return new Response('Unauthorized', { status: 401 });

  const now = new Date();
  // ?now=1 sends at once (manual test with the same secret).
  const manual = new URL(request.url).searchParams.get('now') === '1';
  if (!manual && swedishHour(now) !== 8) return Response.json({ sent: false, reason: 'not 08:00 in Sweden' });

  const day = yesterdayInSweden(now);
  if (!manual && !(await claimReport(day))) return Response.json({ sent: false, reason: 'already sent', day });

  const result = await sendMorningReport(day);
  return Response.json({ sent: result.email || result.telegram, day, ...result });
}
