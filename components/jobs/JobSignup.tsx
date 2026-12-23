'use client';

// Sign-up for Job matching in one step (client request 2026-12-23): CV, email, consent, and an optional wish for other jobs.
// The AI chooses the job titles and the filters. The person can change them later on the personal page.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CircleCheck, ExternalLink, FileText, LoaderCircle } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { JOB_LIMITS } from '@/lib/jobs/types';
import ErrorNote from './ErrorNote';
import { errorText, post, type JobsLabels } from './labels';

export default function JobSignup({ labels, locale }: { labels: JobsLabels; locale: 'sv' | 'en' }) {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [wish, setWish] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Move focus to the result, so keyboard and screen-reader users notice it.
  useEffect(() => {
    if (done) heading.current?.focus();
  }, [done]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!file && !text.trim()) return setError(labels.errors.empty);
    if (file && file.size > JOB_LIMITS.cvBytes) return setError(labels.errors['too-large']);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError(labels.errors.email);
    if (!consent) return setError(labels.errors.consent);
    setBusy(true);
    setError(null);
    const form = new FormData();
    if (file) form.set('file', file);
    else form.set('text', text);
    form.set('wish', wish.trim());
    form.set('email', email.trim());
    form.set('locale', locale);
    form.set('consent', 'yes');
    form.set('website', website);
    const answer = await post('/api/jobs/signup', form);
    setBusy(false);
    if (!answer.ok) return setError(errorText(labels, answer.error));
    setDone(true);
  }

  const f = labels.form;
  if (done) {
    return (
      <div className="card card-highlight">
        <CircleCheck size={32} strokeWidth={2} className="text-success" aria-hidden />
        <h2 ref={heading} tabIndex={-1} className="type-h3 mt-4 text-primary outline-none">{f.doneTitle}</h2>
        <p className="mt-2 break-words">{f.doneText.replace('{email}', email.trim())}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="card space-y-6 p-6 md:p-8">
      <div>
        <label htmlFor="cv-file" className="field-label">{f.fileLabel}</label>
        <div className="relative rounded-control border border-dashed border-muted bg-bg p-5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-secondary">
          <input
            id="cv-file"
            type="file"
            accept="application/pdf,.pdf"
            aria-describedby="cv-file-hint"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setError(null);
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
          <p className="flex items-center gap-3 font-medium text-secondary">
            <FileText size={24} strokeWidth={2} className="shrink-0" aria-hidden />
            <span className="min-w-0 break-words">{file ? file.name : f.fileButton}</span>
          </p>
          <p id="cv-file-hint" className="type-small mt-1 text-muted">{f.fileHint}</p>
        </div>
        {!file && (
          <details className="mt-3">
            <summary className="link min-h-11 cursor-pointer content-center">{f.textToggle}</summary>
            <label htmlFor="cv-text" className="field-label mt-3">{f.textLabel}</label>
            <textarea id="cv-text" rows={6} maxLength={JOB_LIMITS.cvText} value={text} onChange={(e) => setText(e.target.value)} className="field-input" />
          </details>
        )}
      </div>

      <div>
        <label htmlFor="job-wish" className="field-label">{f.wish}</label>
        <input
          id="job-wish"
          type="text"
          aria-describedby="job-wish-hint"
          maxLength={JOB_LIMITS.wish}
          value={wish}
          onChange={(e) => setWish(e.target.value)}
          className="field-input"
        />
        <p id="job-wish-hint" className="type-small mt-2 text-muted">{f.wishHint}</p>
      </div>

      <div>
        <label htmlFor="job-email" className="field-label">{f.email}</label>
        <input
          id="job-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          required
          maxLength={JOB_LIMITS.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field-input"
        />
      </div>

      <div className="flex items-start gap-3">
        <input
          id="cv-consent"
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          aria-describedby="cv-consent-hint"
          className="mt-0.5 h-6 w-6 shrink-0 accent-secondary"
        />
        <div>
          <label htmlFor="cv-consent">{f.consent}</label>{' '}
          <Link href="/privacy" target="_blank" rel="noopener" className="link inline-flex items-center gap-1">
            {f.privacyLink}
            <span className="sr-only"> {f.newTab}</span>
            <ExternalLink size={16} strokeWidth={2} aria-hidden />
          </Link>
          <p id="cv-consent-hint" className="type-small mt-2 text-muted">{f.consentHint}</p>
        </div>
      </div>

      <div className="honeypot" aria-hidden="true">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <ErrorNote text={error} />
      <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
        {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
        {busy ? f.reading : f.submit}
      </button>
    </form>
  );
}
