// Job matching: everything on the personal page. The code from the personal link is the key; it comes in the body, never in the address.
import { jobsEnabled, json, sameOrigin } from '@/lib/jobs/config';
import { readCode } from '@/lib/jobs/links';
import { runFor } from '@/lib/jobs/run';
import { deleteUser, matchesOf, saveSettings, setActive, setStatus, touch, userById, type JobUser } from '@/lib/jobs/store';
import { parseFilters, parseLang, parseProfile } from '@/lib/jobs/validate';

export const runtime = 'nodejs';
export const maxDuration = 300;

async function view(user: JobUser) {
  return {
    email: user.email,
    lang: user.lang,
    profile: user.profile,
    filters: user.filters,
    // "started" is false until the first search has succeeded, so the Start button can be pressed again after an error.
    started: user.lastSuccessAt !== null,
    active: user.active,
    lastRunDay: user.lastRunDay,
    matches: await matchesOf(user.id),
  };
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
  const code = readCode('page', body?.k);
  if (!code) return json({ error: 'link' }, 401);

  try {
    const user = await userById(code.id, code.version);
    if (!user) return json({ error: 'link' }, 401);
    const reload = async () => json({ me: await view((await userById(code.id, code.version)) ?? user) });

    switch (body.action) {
      case 'load':
        await touch(user.id);
        return json({ me: await view(user) });
      case 'start': {
        if (user.lastSuccessAt) return reload();
        const result = await runFor(user, 'first');
        if (result.state !== 'done') return json({ error: result.state === 'busy' ? 'busy' : 'unavailable' }, 503);
        return reload();
      }
      case 'status': {
        const status = body.status;
        if (status !== 'new' && status !== 'applied' && status !== 'not_relevant') return json({ error: 'bad-request' }, 400);
        if (typeof body.id !== 'string' || !/^[0-9a-f-]{36}$/.test(body.id)) return json({ error: 'bad-request' }, 400);
        return (await setStatus(user.id, body.id, status)) ? json({ ok: true }) : json({ error: 'not-found' }, 404);
      }
      case 'save': {
        const lang = parseLang(body.lang);
        const profile = parseProfile(body.profile);
        if (!lang || !profile.titles.length) return json({ error: 'bad-request' }, 400);
        await saveSettings(user.id, { lang, profile, filters: parseFilters(body.filters) });
        return reload();
      }
      case 'pause':
      case 'resume':
        await setActive(user.id, body.action === 'resume');
        return reload();
      case 'delete':
        await deleteUser(user.id);
        return json({ deleted: true });
      default:
        return json({ error: 'bad-request' }, 400);
    }
  } catch (err) {
    console.error('[jobs] Personal page failed:', err instanceof Error ? err.message : 'unknown');
    return json({ error: 'unavailable' }, 502);
  }
}
