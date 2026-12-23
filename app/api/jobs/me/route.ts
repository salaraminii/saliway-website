// The account: everything that a signed-in person can see and change. The session cookie is the key (lib/account/session.ts).
import { currentUser, endAllSessions } from '@/lib/account/session';
import { jobsEnabled, json, maxUsers, sameOrigin } from '@/lib/jobs/config';
import { canSearchNow, runFor } from '@/lib/jobs/run';
import {
  addOwnJob, countUsers, deleteUser, matchesOf, removeOwnJob, renewLink, saveAccount, saveSettings, setActive, touch, trackJob, userByIdOnly,
  type JobUser,
} from '@/lib/jobs/store';
import { hasSearch, JOB_LIMITS, JOB_STATUSES, MAIL_EVERY } from '@/lib/jobs/types';
import { clean, cleanText, parseDay, parseFilters, parseProfile, searchChanged } from '@/lib/jobs/validate';
import { swedishDay } from '@/lib/sali/db';

export const runtime = 'nodejs';
export const maxDuration = 300;

async function view(user: JobUser) {
  return {
    email: user.email,
    name: user.name,
    locale: user.locale,
    mailEvery: user.mailEvery,
    profile: user.profile,
    filters: user.filters,
    cvUpdatedAt: user.cvUpdatedAt,
    // "started" is false until the first search has succeeded, so the page can try again after an error.
    started: user.lastSuccessAt !== null,
    active: user.active,
    lastRunDay: user.lastRunDay,
    canSearchNow: canSearchNow(user, swedishDay()),
    today: swedishDay(),
    matches: await matchesOf(user.id),
  };
}

const isId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f-]{36}$/.test(v);

/** The part of a job that the person fills in: status, note and the day of the application. */
function tracking(body: Record<string, unknown>) {
  const status = JOB_STATUSES.find((s) => s === body.status);
  return status && { status, note: cleanText(body.note, JOB_LIMITS.note), appliedOn: parseDay(body.appliedOn) };
}

export async function POST(request: Request): Promise<Response> {
  if (!jobsEnabled()) return json({ error: 'closed' }, 404);
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: 'bad-request' }, 400);
  }

  try {
    const user = await currentUser();
    if (!user) return json({ error: 'signed-out' }, 401);
    const reload = async () => json({ me: await view((await userByIdOnly(user.id)) ?? user) });

    switch (body?.action) {
      case 'load':
        await touch(user.id);
        return json({ me: await view(user) });

      case 'start':
      case 'search-now': {
        const first = body.action === 'start';
        if (!hasSearch(user.profile)) return json({ error: 'titles' }, 400);
        if (first ? user.lastSuccessAt : !canSearchNow(user, swedishDay())) return reload();
        const result = await runFor(user, first ? 'first' : 'extra');
        if (result.state !== 'done') return json({ error: result.state === 'busy' ? 'busy' : 'unavailable' }, 503);
        return reload();
      }

      case 'track': {
        const t = tracking(body);
        if (!t || !isId(body.id)) return json({ error: 'bad-request' }, 400);
        const match = await trackJob(user.id, body.id, t, swedishDay());
        return match ? json({ match }) : json({ error: 'not-found' }, 404);
      }
      case 'add-job': {
        const t = tracking(body);
        const headline = clean(body.headline, 200);
        const url = clean(body.url, 500);
        if (!t || !headline) return json({ error: 'headline' }, 400);
        if (url && !(url.startsWith('https://') && URL.canParse(url))) return json({ error: 'url' }, 400);
        const deadline = typeof body.deadline === 'string' && /^20\d{2}-\d{2}-\d{2}$/.test(body.deadline) && !Number.isNaN(Date.parse(body.deadline)) ? body.deadline : null;
        const match = await addOwnJob(
          user.id,
          { ...t, headline, employer: clean(body.employer, 120), place: clean(body.place, 60), url, deadline },
          swedishDay(),
        );
        return match ? json({ match }) : json({ error: 'limit' }, 409);
      }
      case 'remove-job':
        if (!isId(body.id)) return json({ error: 'bad-request' }, 400);
        return (await removeOwnJob(user.id, body.id)) ? json({ ok: true }) : json({ error: 'not-found' }, 404);

      case 'save': {
        const profile = parseProfile(body.profile);
        const filters = parseFilters(body.filters);
        if (!hasSearch(profile)) return json({ error: 'titles' }, 400);
        // The first search without a CV: it takes a place in the test, as a first CV does.
        if (!hasSearch(user.profile) && (await countUsers()) >= maxUsers()) return json({ error: 'full' }, 409);
        // Set here, never by the browser: the next run also looks for older ads when the search is new.
        profile.changedAt = searchChanged(user, { profile, filters }) ? new Date().toISOString() : user.profile.changedAt;
        await saveSettings(user.id, { profile, filters });
        return reload();
      }
      case 'settings': {
        const mailEvery = MAIL_EVERY.find((m) => m === body.mailEvery);
        if (!mailEvery) return json({ error: 'bad-request' }, 400);
        await saveAccount(user.id, { name: clean(body.name, JOB_LIMITS.name), locale: body.locale === 'en' ? 'en' : 'sv', mailEvery });
        return reload();
      }
      case 'pause':
      case 'resume':
        await setActive(user.id, body.action === 'resume');
        return reload();

      case 'sign-out-all':
        // Also the links in old emails, because they open the account too.
        await renewLink(user);
        await endAllSessions(user.id);
        return json({ ok: true });
      case 'delete':
        // The database deletes the jobs and the sessions together with the person.
        await endAllSessions(user.id);
        await deleteUser(user.id);
        return json({ deleted: true });
      default:
        return json({ error: 'bad-request' }, 400);
    }
  } catch (err) {
    console.error('[jobs] Account failed:', err instanceof Error ? err.message : 'unknown');
    return json({ error: 'unavailable' }, 502);
  }
}
