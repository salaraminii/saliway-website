// Job matching, step 2: saves the checked profile and sends the personal link to the email address.
// The answer never says if an address is already registered. Nothing runs until the person opens the link and presses Start.
import { jobsEnabled, json, maxUsers, sameOrigin, takeJobsSlot } from '@/lib/jobs/config';
import { sendLinkMail } from '@/lib/jobs/mail';
import { countUsers, createUser, markLinkSent, saveSettings, userByEmail } from '@/lib/jobs/store';
import { parseEmail, parseFilters, parseLang, parseProfile } from '@/lib/jobs/validate';

export const runtime = 'nodejs';
export const maxDuration = 30;

const LINK_PAUSE_MS = 10 * 60_000;

export async function POST(request: Request): Promise<Response> {
  if (!jobsEnabled()) return json({ error: 'closed' }, 404);
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: 'bad-request' }, 400);
  }
  if (!body || typeof body !== 'object') return json({ error: 'bad-request' }, 400);
  // Hidden field that only scripts fill in.
  if (body.website) return json({ ok: true });

  const email = parseEmail(body.email);
  if (!email) return json({ error: 'email' }, 400);
  const lang = parseLang(body.lang);
  const profile = parseProfile(body.profile);
  if (body.consent !== true || !lang || !profile.titles.length) return json({ error: 'bad-request' }, 400);
  const settings = { locale: body.locale === 'en' ? ('en' as const) : ('sv' as const), lang, profile, filters: parseFilters(body.filters) };

  if (!(await takeJobsSlot(request, 'jobs-signup', 5))) return json({ error: 'limit' }, 429);

  try {
    const full = (await countUsers()) >= maxUsers();
    let user = await userByEmail(email);
    if (user && !user.confirmed) {
      // Nobody has proved that they own the address yet, so the newest sign-up counts.
      await saveSettings(user.id, settings);
      user = { ...user, ...settings };
    }
    if (!user && !full) user = (await createUser(email, settings)) ?? (await userByEmail(email));
    if (user && (!user.linkSentAt || Date.now() - new Date(user.linkSentAt).getTime() > LINK_PAUSE_MS)) {
      if ((await sendLinkMail(user)) !== 'sent') return json({ error: 'unavailable' }, 502);
      await markLinkSent(user.id);
    }
    return full ? json({ error: 'full' }, 409) : json({ ok: true });
  } catch (err) {
    console.error('[jobs] Sign-up failed:', err instanceof Error ? err.message : 'unknown');
    return json({ error: 'unavailable' }, 502);
  }
}
