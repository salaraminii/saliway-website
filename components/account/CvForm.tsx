'use client';

import { useState, type FormEvent } from 'react';
import { LoaderCircle } from 'lucide-react';
import { CvConsent, CvFields } from '@/components/jobs/CvFields';
import ErrorNote from '@/components/jobs/ErrorNote';
import { post } from '@/components/jobs/labels';
import { EMPTY_SEARCH, NoCvFields, NoCvSwitch, readySearch, type SearchDraft } from '@/components/jobs/NoCvFields';
import { JOB_LIMITS } from '@/lib/jobs/types';
import { panelError, type PanelLabels } from './labels';

/** The first CV of an account, or a new one. Instead of the first CV, the person can choose job titles and filters. `onDone` loads the account again. */
export default function CvForm({ t, first, onDone }: { t: PanelLabels; first: boolean; onDone: () => Promise<void> }) {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [wish, setWish] = useState('');
  const [consent, setConsent] = useState(false);
  const [noCv, setNoCv] = useState(false);
  const [search, setSearch] = useState<SearchDraft>(EMPTY_SEARCH);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const f = t.jobs.form;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (noCv) {
      const own = readySearch(search);
      if (!own.titles.length) return setError(t.jobs.errors.titles);
      if (!consent) return setError(t.jobs.errors.consentNoCv);
      return send(() => post('/api/jobs/me', { action: 'save', profile: { ownTitles: own.titles }, filters: own.filters }));
    }
    if (!file && !text.trim()) return setError(first ? t.jobs.errors.emptyOrNoCv : panelError(t, 'empty'));
    if (file && file.size > JOB_LIMITS.cvBytes) return setError(panelError(t, 'too-large'));
    if (!consent) return setError(t.jobs.errors.consent);
    const form = new FormData();
    if (file) form.set('file', file);
    else form.set('text', text);
    form.set('wish', wish.trim());
    form.set('consent', 'yes');
    await send(() => post('/api/jobs/cv', form));
  }

  async function send(request: () => ReturnType<typeof post>) {
    setBusy(true);
    setError(null);
    const answer = await request();
    if (!answer.error) await onDone();
    else setError(answer.error === 'consent' ? t.jobs.errors.consent : panelError(t, answer.error));
    setBusy(false);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {!noCv && (
        <CvFields labels={t.jobs} file={file} text={text} onFile={(next) => {
          setFile(next);
          setError(null);
        }} onText={setText} />
      )}
      {first && (
        <NoCvSwitch labels={t.jobs} checked={noCv} onChange={(on) => {
          setNoCv(on);
          setConsent(false);
          setError(null);
        }} />
      )}
      {noCv && <NoCvFields labels={t.jobs} value={search} onChange={(next) => {
        setSearch(next);
        setError(null);
      }} />}
      {first && !noCv && (
        <div>
          <label htmlFor="cv-wish" className="field-label">{f.wish}</label>
          <input id="cv-wish" type="text" aria-describedby="cv-wish-hint" maxLength={JOB_LIMITS.wish} value={wish} onChange={(e) => setWish(e.target.value)} className="field-input" />
          <p id="cv-wish-hint" className="type-small mt-2 text-muted">{f.wishHint}</p>
        </div>
      )}
      <CvConsent labels={t.jobs} checked={consent} noCv={noCv} onChange={(on) => {
        setConsent(on);
        setError(null);
      }} />
      <ErrorNote text={error} />
      <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
        {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
        {busy ? (noCv ? f.sending : f.reading) : first ? f.submit : t.cv.submit}
      </button>
    </form>
  );
}
