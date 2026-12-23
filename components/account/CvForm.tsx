'use client';

import { useState, type FormEvent } from 'react';
import { LoaderCircle } from 'lucide-react';
import { CvConsent, CvFields } from '@/components/jobs/CvFields';
import ErrorNote from '@/components/jobs/ErrorNote';
import { post } from '@/components/jobs/labels';
import { JOB_LIMITS } from '@/lib/jobs/types';
import { panelError, type PanelLabels } from './labels';

/** The first CV of an account, or a new one. `onDone` loads the account again. */
export default function CvForm({ t, first, onDone }: { t: PanelLabels; first: boolean; onDone: () => Promise<void> }) {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [wish, setWish] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const f = t.jobs.form;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!file && !text.trim()) return setError(panelError(t, 'empty'));
    if (file && file.size > JOB_LIMITS.cvBytes) return setError(panelError(t, 'too-large'));
    if (!consent) return setError(t.jobs.errors.consent);
    setBusy(true);
    setError(null);
    const form = new FormData();
    if (file) form.set('file', file);
    else form.set('text', text);
    form.set('wish', wish.trim());
    form.set('consent', 'yes');
    const answer = await post('/api/jobs/cv', form);
    if (answer.ok) await onDone();
    else setError(answer.error === 'consent' ? t.jobs.errors.consent : panelError(t, answer.error));
    setBusy(false);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <CvFields labels={t.jobs} file={file} text={text} onFile={(next) => {
        setFile(next);
        setError(null);
      }} onText={setText} />
      {first && (
        <div>
          <label htmlFor="cv-wish" className="field-label">{f.wish}</label>
          <input id="cv-wish" type="text" aria-describedby="cv-wish-hint" maxLength={JOB_LIMITS.wish} value={wish} onChange={(e) => setWish(e.target.value)} className="field-input" />
          <p id="cv-wish-hint" className="type-small mt-2 text-muted">{f.wishHint}</p>
        </div>
      )}
      <CvConsent labels={t.jobs} checked={consent} onChange={setConsent} />
      <ErrorNote text={error} />
      <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
        {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
        {busy ? f.reading : first ? f.submit : t.cv.submit}
      </button>
    </form>
  );
}
