import type sv from '@/messages/sv.json';

/** All texts of Job matching, passed from the page as props (no message catalogue is sent to the browser). */
export type JobsLabels = Omit<(typeof sv)['jobs'], 'mail' | 'privacy'>;

export type JobsError = keyof JobsLabels['errors'];

export const errorText = (labels: JobsLabels, code: unknown): string =>
  labels.errors[(typeof code === 'string' && code in labels.errors ? code : 'unavailable') as JobsError];

/** Each explanation language in its own name. */
export const LANG_NAMES = { sv: 'Svenska', en: 'English', fa: 'فارسی', ar: 'العربية', ckb: 'کوردی (سۆرانی)' } as const;
export const isRtl = (lang: string) => lang === 'fa' || lang === 'ar' || lang === 'ckb';

/** Sends JSON to one of our own routes. Network trouble gives the normal "try again" error. */
export async function post(path: string, body: object | FormData): Promise<Record<string, unknown>> {
  try {
    const form = body instanceof FormData;
    const res = await fetch(path, {
      method: 'POST',
      body: form ? body : JSON.stringify(body),
      headers: form ? undefined : { 'Content-Type': 'application/json' },
    });
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return { error: 'unavailable' };
  }
}

/** Leaves out the email and privacy texts, which the browser does not need. */
export function pickLabels(jobs: (typeof sv)['jobs']): JobsLabels {
  const { title, metaDescription, lead, free, steps, form, profile, signup, page, errors } = jobs;
  return { title, metaDescription, lead, free, steps, form, profile, signup, page, errors };
}
