// Job matching, step 1: the AI reads the CV and answers with a profile that the person can check.
// Nothing is stored here: not the CV and not the profile.
import { readCv, type CvInput } from '@/lib/jobs/ai';
import { jobsBudgetLeft, jobsEnabled, json, sameOrigin, takeJobsSlot } from '@/lib/jobs/config';
import { JOB_LIMITS } from '@/lib/jobs/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MIN_TEXT = 100;

export async function POST(request: Request): Promise<Response> {
  if (!jobsEnabled()) return json({ error: 'closed' }, 404);
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (Number(request.headers.get('content-length') ?? 0) > JOB_LIMITS.cvBytes + 100_000) return json({ error: 'too-large' }, 413);

  let cv: CvInput | null = null;
  try {
    const form = await request.formData();
    if (form.get('consent') !== 'yes') return json({ error: 'consent' }, 400);
    const file = form.get('file');
    const text = form.get('text');
    if (file instanceof File && file.size > 0) {
      if (file.size > JOB_LIMITS.cvBytes) return json({ error: 'too-large' }, 413);
      const bytes = Buffer.from(await file.arrayBuffer());
      // The first bytes decide, not the file name.
      if (bytes.subarray(0, 5).toString('latin1') !== '%PDF-') return json({ error: 'not-pdf' }, 400);
      cv = { kind: 'pdf', base64: bytes.toString('base64') };
    } else if (typeof text === 'string' && text.trim().length >= MIN_TEXT) {
      cv = { kind: 'text', text: text.trim().slice(0, JOB_LIMITS.cvText) };
    }
  } catch {
    return json({ error: 'bad-request' }, 400);
  }
  if (!cv) return json({ error: 'empty' }, 400);

  if (!process.env.ANTHROPIC_API_KEY || !(await jobsBudgetLeft())) return json({ error: 'unavailable' }, 503);
  if (!(await takeJobsSlot(request, 'jobs-cv', 8))) return json({ error: 'limit' }, 429);

  try {
    const result = await readCv(cv);
    return result ? json(result) : json({ error: 'not-cv' }, 422);
  } catch (err) {
    console.error('[jobs] CV reading failed:', err instanceof Error ? err.message.slice(0, 200) : 'unknown');
    return json({ error: 'unavailable' }, 502);
  }
}
