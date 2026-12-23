// The CV in a form, as a PDF or as pasted text. Used by the sign-up and by the account. Server only.
import type { CvInput } from './ai';
import { JOB_LIMITS } from './types';

const MIN_TEXT = 100;

/** Checked before the body is read. */
export const bodyTooLarge = (request: Request) => Number(request.headers.get('content-length') ?? 0) > JOB_LIMITS.cvBytes + 100_000;

export async function cvFromForm(form: FormData): Promise<CvInput | { error: 'too-large' | 'not-pdf' | 'empty'; status: number }> {
  const file = form.get('file');
  const text = form.get('text');
  if (file instanceof File && file.size > 0) {
    if (file.size > JOB_LIMITS.cvBytes) return { error: 'too-large', status: 413 };
    const bytes = Buffer.from(await file.arrayBuffer());
    // The first bytes decide, not the file name.
    if (bytes.subarray(0, 5).toString('latin1') !== '%PDF-') return { error: 'not-pdf', status: 400 };
    return { kind: 'pdf', base64: bytes.toString('base64') };
  }
  if (typeof text === 'string' && text.trim().length >= MIN_TEXT) return { kind: 'text', text: text.trim().slice(0, JOB_LIMITS.cvText) };
  return { error: 'empty', status: 400 };
}
