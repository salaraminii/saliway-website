// Job matching, sign-up in one step: the AI reads the CV and chooses the profile and the filters, then a code is
// sent to the email address. Without a CV the person chooses job titles and filters, and no AI is needed here: the browser
// sends the choices again together with the code (/api/account), so nothing is stored before the address is proved.
// The CV itself is never stored. The answer never says if an address is already registered.
// Nothing runs until the person has given the code, so nobody can sign up somebody else for the daily emails.
import { sendCode } from '@/lib/account/send-code';
import { readCv } from '@/lib/jobs/ai';
import { jobsBudgetLeft, jobsEnabled, json, maxUsers, sameOrigin, takeJobsSlot } from '@/lib/jobs/config';
import { bodyTooLarge, cvFromForm } from '@/lib/jobs/cv-form';
import { countUsers, createUser, saveSettings, userByEmail } from '@/lib/jobs/store';
import { JOB_LIMITS } from '@/lib/jobs/types';
import { clean, parseEmail, parseOwnSearch } from '@/lib/jobs/validate';

export const runtime = 'nodejs';
export const maxDuration = 60;

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function POST(request: Request): Promise<Response> {
  if (!jobsEnabled()) return json({ error: 'closed' }, 404);
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (bodyTooLarge(request)) return json({ error: 'too-large' }, 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'bad-request' }, 400);
  }
  if (form.get('consent') !== 'yes') return json({ error: 'consent' }, 400);
  const email = parseEmail(form.get('email'));
  if (!email) return json({ error: 'email' }, 400);
  const locale = form.get('locale') === 'en' ? ('en' as const) : ('sv' as const);

  const search = form.get('search');
  if (typeof search === 'string' && !parseOwnSearch(parseJson(search))) return json({ error: 'titles' }, 400);
  const cv = search === null ? await cvFromForm(form) : null;
  if (cv && 'error' in cv) return json({ error: cv.error }, cv.status);

  if (cv && !(await takeJobsSlot(request, 'jobs-signup', 5))) return json({ error: 'limit' }, 429);

  try {
    // The same answer for everybody when the test is full, so nobody can find out who has an account.
    if ((await countUsers()) >= maxUsers()) return json({ error: 'full' }, 409);
    const user = cv && (await userByEmail(email));
    // A confirmed person only gets a code: a stranger must not be able to change somebody's profile.
    if (cv && !user?.confirmed) {
      if (!process.env.ANTHROPIC_API_KEY || !(await jobsBudgetLeft())) return json({ error: 'unavailable' }, 503);
      const read = await readCv(cv, clean(form.get('wish'), JOB_LIMITS.wish));
      if (!read) return json({ error: 'not-cv' }, 422);
      const settings = { locale, ...read };
      // Nobody has proved that they own the address yet, so the newest sign-up counts.
      if (user) await saveSettings(user.id, { ...settings, newCv: true });
      else await createUser(email, settings);
    }
    const sent = await sendCode(request, email, locale);
    return sent === 'ok' ? json({ ok: true }) : json({ error: sent }, sent === 'limit' ? 429 : 502);
  } catch (err) {
    console.error('[jobs] Sign-up failed:', err instanceof Error ? err.message.slice(0, 200) : 'unknown');
    return json({ error: 'unavailable' }, 502);
  }
}
