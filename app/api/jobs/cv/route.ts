// A signed-in person uploads the first CV or a new one. The CV itself is never stored: the AI reads it once.
import { currentUser } from '@/lib/account/session';
import { readCv } from '@/lib/jobs/ai';
import { jobsBudgetLeft, jobsEnabled, json, maxUsers, sameOrigin, takeDailySlot } from '@/lib/jobs/config';
import { bodyTooLarge, cvFromForm } from '@/lib/jobs/cv-form';
import { countUsers, saveSettings } from '@/lib/jobs/store';
import { hasSearch, JOB_LIMITS } from '@/lib/jobs/types';
import { clean, parseProfile, searchChanged } from '@/lib/jobs/validate';

export const runtime = 'nodejs';
export const maxDuration = 60;

const CVS_PER_DAY = 5;

export async function POST(request: Request): Promise<Response> {
  if (!jobsEnabled()) return json({ error: 'closed' }, 404);
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (bodyTooLarge(request)) return json({ error: 'too-large' }, 413);
  try {
    const user = await currentUser();
    if (!user) return json({ error: 'signed-out' }, 401);
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return json({ error: 'bad-request' }, 400);
    }
    if (form.get('consent') !== 'yes') return json({ error: 'consent' }, 400);
    const cv = await cvFromForm(form);
    if ('error' in cv) return json({ error: cv.error }, cv.status);
    // A person who searches without a CV already has a place, and keeps the own titles and filters when a CV comes later.
    const first = !hasSearch(user.profile);
    if (first && (await countUsers()) >= maxUsers()) return json({ error: 'full' }, 409);
    if (!(await takeDailySlot(`jobs-cv:${user.id}`, CVS_PER_DAY))) return json({ error: 'limit' }, 429);
    if (!process.env.ANTHROPIC_API_KEY || !(await jobsBudgetLeft())) return json({ error: 'unavailable' }, 503);

    const read = await readCv(cv, first ? clean(form.get('wish'), JOB_LIMITS.wish) : '');
    if (!read) return json({ error: 'not-cv' }, 422);
    if (first) {
      await saveSettings(user.id, { ...read, newCv: true });
      return json({ ok: true });
    }
    // A new CV replaces what came from the old one. The person's own choices stay: own titles, wish, places and filters.
    const next = {
      profile: parseProfile({ ...read.profile, ownTitles: user.profile.ownTitles, goal: user.profile.goal }),
      filters: { ...user.filters, licence: user.filters.licence || read.filters.licence },
    };
    next.profile.changedAt = searchChanged(user, next) ? new Date().toISOString() : user.profile.changedAt;
    await saveSettings(user.id, { ...next, newCv: true });
    return json({ ok: true });
  } catch (err) {
    console.error('[jobs] CV upload failed:', err instanceof Error ? err.message.slice(0, 200) : 'unknown');
    return json({ error: 'unavailable' }, 502);
  }
}
