// The daily run of Job matching, started by Vercel Cron (vercel.json) at 07:00 and 08:00 UTC.
// Only the run that lands at 09:xx Swedish time works, so it follows summer and winter time (client request 2026-12-23).
// An email is sent only when there is at least one new match, and as often as the person wants (lib/jobs/mail.ts).
// The answer and the log hold numbers only.
import { cronAuthorized } from '@/lib/cron-auth';
import { jobsEnabled, json, maxUsers } from '@/lib/jobs/config';
import { sendDueMail } from '@/lib/jobs/mail';
import { runFor } from '@/lib/jobs/run';
import { usersToRun } from '@/lib/jobs/store';
import { swedishDay } from '@/lib/sali/db';
import { sendMessage } from '@/lib/telegram';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const PARALLEL = 4;
/** No new person is started after this, so the last ones can finish inside maxDuration. */
const STOP_AFTER_MS = 170_000;

const swedishHour = () =>
  Number(new Date().toLocaleString('sv-SE', { hour: '2-digit', hour12: false, timeZone: 'Europe/Stockholm' }));

export async function GET(request: Request): Promise<Response> {
  if (!cronAuthorized(request)) return new Response('Unauthorized', { status: 401 });
  if (!jobsEnabled()) return json({ ran: false, reason: 'closed' });
  // ?now=1 runs at once (manual test with the same secret).
  const manual = new URL(request.url).searchParams.get('now') === '1';
  if (!manual && swedishHour() !== 9) return json({ ran: false, reason: 'not 09:00 in Sweden' });

  const started = Date.now();
  const today = swedishDay();
  const total = { people: 0, matches: 0, emails: 0, failed: 0, skipped: 0 };
  try {
    const queue = await usersToRun(today, maxUsers());
    total.people = queue.length;
    const worker = async () => {
      for (let user = queue.shift(); user; user = queue.shift()) {
        if (Date.now() - started > STOP_AFTER_MS) {
          total.skipped++;
          continue;
        }
        try {
          const result = await runFor(user, 'daily');
          if (result.state === 'failed') total.failed++;
          if (result.state === 'budget' || result.state === 'busy') total.skipped++;
          if (result.state !== 'done') continue;
          total.matches += result.matches.length;
          const mail = await sendDueMail(user, result.matches, today);
          if (mail === 'sent') total.emails++;
          else if (mail !== 'not-due') total.failed++;
        } catch (err) {
          total.failed++;
          console.error('[jobs] Daily run, one person failed:', err instanceof Error ? err.message : 'unknown');
        }
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
  } catch (err) {
    total.failed++;
    console.error('[jobs] Daily run failed:', err instanceof Error ? err.message : 'unknown');
  }
  console.info('[jobs] Daily run:', JSON.stringify(total));

  const admin = process.env.TELEGRAM_ADMIN_CHAT_ID;
  if (admin && (total.failed || total.skipped)) {
    await sendMessage(admin, `Jobbmatchning: ${total.failed} fel, ${total.skipped} överhoppade av ${total.people} personer.`).catch(() => {});
  }
  return json({ ran: true, ...total });
}
