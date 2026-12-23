'use client';

// Sign-up for Job matching in one step (client request 2026-12-23): CV, email, consent, and an optional wish for other jobs.
// The AI chooses the job titles and the filters. The person can change them later in the account.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CircleCheck, LoaderCircle } from 'lucide-react';
import { useSignedIn } from '@/components/account/useSignedIn';
import { Link } from '@/i18n/navigation';
import { JOB_LIMITS } from '@/lib/jobs/types';
import { CvConsent, CvFields } from './CvFields';
import ErrorNote from './ErrorNote';
import { errorText, post, type JobsLabels } from './labels';

/** For people who already have an account: they change the CV there. */
type AccountTexts = { title: string; text: string; button: string; question: string; signIn: string };

export default function JobSignup({ labels, account, locale }: { labels: JobsLabels; account: AccountTexts; locale: 'sv' | 'en' }) {
  const signedIn = useSignedIn();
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

  if (signedIn) {
    return (
      <div className="card p-6 md:p-8">
        <h2 className="type-h3 text-primary">{account.title}</h2>
        <p className="mt-2">{account.text}</p>
        <Link href="/account" className="btn-primary mt-6">{account.button}</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="card space-y-6 p-6 md:p-8">
      <CvFields labels={labels} file={file} text={text} onFile={(next) => {
        setFile(next);
        setError(null);
      }} onText={setText} />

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

      <CvConsent labels={labels} checked={consent} onChange={setConsent} />

      <div className="honeypot" aria-hidden="true">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <ErrorNote text={error} />
      <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
        {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
        {busy ? f.reading : f.submit}
      </button>
      <p>
        {account.question}{' '}
        <Link href="/account/sign-in" className="link inline-flex min-h-11 items-center">{account.signIn}</Link>
      </p>
    </form>
  );
}
