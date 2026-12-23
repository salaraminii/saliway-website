'use client';

// Sign-up for Job matching in three steps: CV -> check the profile -> link by email.
// The CV and the profile live only in this tab until the person presses the last button.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CircleCheck, ExternalLink, FileText, LoaderCircle } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { JOB_LIMITS, type JobProfile } from '@/lib/jobs/types';
import ErrorNote from './ErrorNote';
import { errorText, post, type JobsLabels } from './labels';
import ProfileFields, { type Settings } from './ProfileFields';

export default function JobSignup({ labels, locale }: { labels: JobsLabels; locale: 'sv' | 'en' }) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [consent, setConsent] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Move focus to the new step, so keyboard and screen-reader users notice it.
  useEffect(() => {
    if (step > 0) heading.current?.focus();
  }, [step]);

  async function readCv(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!file && !text.trim()) return setError(labels.errors.empty);
    if (file && file.size > JOB_LIMITS.cvBytes) return setError(labels.errors['too-large']);
    if (!consent) return setError(labels.errors.consent);
    setBusy(true);
    setError(null);
    const form = new FormData();
    if (file) form.set('file', file);
    else form.set('text', text);
    form.set('consent', 'yes');
    const answer = await post('/api/jobs/read-cv', form);
    setBusy(false);
    if (!answer.profile) return setError(errorText(labels, answer.error));
    setSettings({
      profile: answer.profile as JobProfile,
      filters: { regions: [], towns: [], remote: false, worktime: 'any', licence: answer.licence === true, noExperience: false },
      lang: locale,
    });
    setStep(1);
  }

  async function signUp(e: FormEvent) {
    e.preventDefault();
    if (busy || !settings) return;
    if (!settings.profile.titles.length) return setError(labels.errors.titles);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError(labels.errors.email);
    setBusy(true);
    setError(null);
    const answer = await post('/api/jobs/signup', { ...settings, email, locale, consent: true, website });
    setBusy(false);
    if (!answer.ok) return setError(errorText(labels, answer.error));
    setStep(2);
  }

  const f = labels.form;
  return (
    <div className="card p-6 md:p-8">
      <ol className="mb-8 flex gap-2">
        {labels.steps.map((name, i) => (
          <li
            key={name}
            aria-current={i === step ? 'step' : undefined}
            className={`type-small flex-1 border-t-4 pt-2 font-medium ${i <= step ? 'border-secondary text-primary' : 'border-line text-muted'}`}
          >
            {i + 1}. {name}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <form onSubmit={readCv} noValidate className="space-y-6">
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
          </div>

          {!file && (
            <div>
              <p className="mb-4 text-center text-muted">{f.or}</p>
              <label htmlFor="cv-text" className="field-label">{f.textLabel}</label>
              <textarea id="cv-text" rows={6} dir="auto" maxLength={JOB_LIMITS.cvText} value={text} onChange={(e) => setText(e.target.value)} className="field-input" />
            </div>
          )}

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

          <ErrorNote text={error} />
          <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
            {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
            {busy ? f.reading : f.read}
          </button>
        </form>
      )}

      {step === 1 && settings && (
        <form onSubmit={signUp} noValidate>
          <h2 ref={heading} tabIndex={-1} className="type-h3 text-primary outline-none">{labels.profile.title}</h2>
          <p className="mt-2 mb-6">{labels.profile.lead}</p>
          <ProfileFields labels={labels} value={settings} onChange={setSettings} />
          <div className="mt-8 border-t border-line pt-6">
            <label htmlFor="job-email" className="field-label">{labels.signup.email}</label>
            <input
              id="job-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              required
              maxLength={JOB_LIMITS.email}
              aria-describedby="job-email-hint"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field-input"
            />
            <p id="job-email-hint" className="type-small mt-2 text-muted">{labels.signup.emailHint}</p>
          </div>
          <div className="honeypot" aria-hidden="true">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </div>
          <ErrorNote text={error} />
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="submit" disabled={busy} className="btn-primary">
              {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
              {busy ? labels.signup.sending : labels.signup.submit}
            </button>
            <button type="button" disabled={busy} className="btn-secondary" onClick={() => { setStep(0); setError(null); }}>
              {labels.signup.back}
            </button>
          </div>
        </form>
      )}

      {step === 2 && (
        <div>
          <CircleCheck size={32} strokeWidth={2} className="text-success" aria-hidden />
          <h2 ref={heading} tabIndex={-1} className="type-h3 mt-4 text-primary outline-none">{labels.signup.doneTitle}</h2>
          <p className="mt-2 break-words">{labels.signup.doneText.replace('{email}', email.trim())}</p>
        </div>
      )}
    </div>
  );
}
