// The "unsubscribe" button of the email program (RFC 8058, List-Unsubscribe-Post). It only stops the daily emails and searches.
// GET changes nothing, because email scanners open links.
import { json } from '@/lib/jobs/config';
import { readCode } from '@/lib/jobs/links';
import { setActive, userById } from '@/lib/jobs/store';

export const runtime = 'nodejs';

export async function POST(request: Request): Promise<Response> {
  const code = readCode('stop', new URL(request.url).searchParams.get('k'));
  if (!code) return json({ error: 'link' }, 401);
  try {
    const user = await userById(code.id, code.version);
    if (user) await setActive(user.id, false);
    return json({ ok: true });
  } catch (err) {
    console.error('[jobs] Stop failed:', err instanceof Error ? err.message : 'unknown');
    return json({ error: 'unavailable' }, 502);
  }
}
