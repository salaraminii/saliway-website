// Job matching, sign-up in one step: the AI reads the CV and chooses the profile and the filters, then the personal link is
// sent to the email address. The CV itself is never stored. The answer never says if an address is already registered.
// Nothing runs until the person opens the link, so nobody can sign up somebody else for the daily emails.
import { readCv, type CvInput } from '@/lib/jobs/ai';
import { jobsBudgetLeft, jobsEnabled, json, maxUsers, sameOrigin, takeJobsSlot } from '@/lib/jobs/config';
import { sendLinkMail } from '@/lib/jobs/mail';
import { countUsers, createUser, markLinkSent, saveSettings, userByEmail } from '@/lib/jobs/store';
import { JOB_LIMITS } from '@/lib/jobs/types';
import { clean, parseEmail } from '@/lib/jobs/validate';

export const runtime = 'nodejs';
export const maxDuration = 60;

const LINK_PAUSE_MS = 10 * 60_000;
const MIN_TEXT = 100;

export async function POST(request: Request): Promise<Response> {
  if (!jobsEnabled()) return json({ error: 'closed' }, 404);
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (Number(request.headers.get('content-length') ?? 0) > JOB_LIMITS.cvBytes + 100_000) return json({ error: 'too-large' }, 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'bad-request' }, 400);
  }
  // Hidden field that only scripts fill in.
  if (form.get('website')) return json({ ok: true });
  if (form.get('consent') !== 'yes') return json({ error: 'consent' }, 400);
  const email = parseEmail(form.get('email'));
  if (!email) return json({ error: 'email' }, 400);
  const locale = form.get('locale') === 'en' ? ('en' as const) : ('sv' as const);

  const file = form.get('file');
  const text = form.get('text');
  let cv: CvInput;
  if (file instanceof File && file.size > 0) {
    if (file.size > JOB_LIMITS.cvBytes) return json({ error: 'too-large' }, 413);
    const bytes = Buffer.from(await file.arrayBuffer());
    // The first bytes decide, not the file name.
    if (bytes.subarray(0, 5).toString('latin1') !== '%PDF-') return json({ error: 'not-pdf' }, 400);
    cv = { kind: 'pdf', base64: bytes.toString('base64') };
  } else if (typeof text === 'string' && text.trim().length >= MIN_TEXT) {
    cv = { kind: 'text', text: text.trim().slice(0, JOB_LIMITS.cvText) };
  } else {
    return json({ error: 'empty' }, 400);
  }

  if (!(await takeJobsSlot(request, 'jobs-signup', 5))) return json({ error: 'limit' }, 429);

  try {
    let user = await userByEmail(email);
    const full = (await countUsers()) >= maxUsers();
    // A confirmed person only gets the link again: a stranger must not be able to change somebody's profile.
    if (!user?.confirmed && !(full && !user)) {
      if (!process.env.ANTHROPIC_API_KEY || !(await jobsBudgetLeft())) return json({ error: 'unavailable' }, 503);
      const read = await readCv(cv, clean(form.get('wish'), JOB_LIMITS.wish));
      if (!read) return json({ error: 'not-cv' }, 422);
      const settings = { locale, ...read };
      if (user) {
        // Nobody has proved that they own the address yet, so the newest sign-up counts.
        await saveSettings(user.id, settings);
        user = { ...user, ...settings };
      } else {
        user = (await createUser(email, settings)) ?? (await userByEmail(email));
      }
    }
    if (user && (!user.linkSentAt || Date.now() - new Date(user.linkSentAt).getTime() > LINK_PAUSE_MS)) {
      if ((await sendLinkMail(user)) !== 'sent') return json({ error: 'unavailable' }, 502);
      await markLinkSent(user.id);
    }
    return full ? json({ error: 'full' }, 409) : json({ ok: true });
  } catch (err) {
    console.error('[jobs] Sign-up failed:', err instanceof Error ? err.message.slice(0, 200) : 'unknown');
    return json({ error: 'unavailable' }, 502);
  }
}
