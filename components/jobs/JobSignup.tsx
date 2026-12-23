'use client';

// Sign-up for Job matching in one step (client request 2026-12-23): CV, email, consent, and an optional wish for other jobs.
// The AI chooses the job titles and the filters. The person can change them later in the account.
// Without a CV the person chooses them here. They are sent again with the code, because only then the address is proved.
import { useState, type FormEvent } from 'react';
import { LoaderCircle } from 'lucide-react';
import CodeForm from '@/components/account/CodeForm';
import type { AuthLabels } from '@/components/account/labels';
import { accountChanged, useSignedIn } from '@/components/account/useSignedIn';
import { Link, useRouter } from '@/i18n/navigation';
import { JOB_LIMITS } from '@/lib/jobs/types';
import { CvConsent, CvFields } from './CvFields';
import ErrorNote from './ErrorNote';
import { EMPTY_SEARCH, NoCvFields, NoCvSwitch, readySearch, type SearchDraft } from './NoCvFields';
import { errorText, post, type JobsLabels } from './labels';

/** The code step, and the card for people who are already signed in: they change the CV in the account. */
type AccountTexts = Pick<AuthLabels, 'code' | 'errors'> & { title: string; text: string; button: string; question: string; signIn: string };

export default function JobSignup({ labels, account, locale }: { labels: JobsLabels; account: AccountTexts; locale: 'sv' | 'en' }) {
  const signedIn = useSignedIn();
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [wish, setWish] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [noCv, setNoCv] = useState(false);
  const [search, setSearch] = useState<SearchDraft>(EMPTY_SEARCH);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<'form' | 'code'>('form');
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (noCv) {
      if (!readySearch(search).titles.length) return setError(labels.errors.titles);
    } else {
      if (!file && !text.trim()) return setError(labels.errors.emptyOrNoCv);
      if (file && file.size > JOB_LIMITS.cvBytes) return setError(labels.errors['too-large']);
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError(labels.errors.email);
    if (!consent) return setError(noCv ? labels.errors.consentNoCv : labels.errors.consent);
    setBusy(true);
    setError(null);
    const form = new FormData();
    if (noCv) form.set('search', JSON.stringify(readySearch(search)));
    else if (file) form.set('file', file);
    else form.set('text', text);
    if (!noCv) form.set('wish', wish.trim());
    form.set('email', email.trim());
    form.set('locale', locale);
    form.set('consent', 'yes');
    const answer = await post('/api/jobs/signup', form);
    setBusy(false);
    if (!answer.ok) return setError(errorText(labels, answer.error));
    setStep('code');
  }

  /** The error text for the code step, or null. */
  const codeError = (key: unknown): string =>
    typeof key === 'string' && key in account.errors ? account.errors[key as keyof AuthLabels['errors']] : labels.errors.unavailable;

  /** A change can be the answer to the error on the screen, so the error goes away. */
  const fixed = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setError(null);
  };
  const f = labels.form;
  if (step === 'code') {
    return (
      <div className="card p-6 md:p-8">
        <CodeForm
          labels={account.code}
          email={email.trim()}
          level={2}
          send={async () => {
            const answer = await post('/api/account', { action: 'code', email: email.trim(), locale });
            return answer.error ? codeError(answer.error) : null;
          }}
          verify={async (code) => {
            const answer = await post('/api/account', {
              action: 'verify', email: email.trim(), code, locale, ...(noCv ? { search: readySearch(search), consent: true } : {}),
            });
            if (!answer.ok) return codeError(answer.error);
            // The first search starts there.
            router.push('/account');
            accountChanged();
            return null;
          }}
          onChangeEmail={() => setStep('form')}
        />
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
      {!noCv && (
        <CvFields labels={labels} file={file} text={text} onFile={(next) => {
          setFile(next);
          setError(null);
        }} onText={setText} />
      )}
      <NoCvSwitch labels={labels} checked={noCv} onChange={(on) => {
        setNoCv(on);
        // The two consents say different things, so a yes to one is not a yes to the other.
        setConsent(false);
        setError(null);
      }} />

      {noCv ? (
        <NoCvFields labels={labels} value={search} onChange={fixed(setSearch)} />
      ) : (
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
      )}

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
          onChange={(e) => fixed(setEmail)(e.target.value)}
          className="field-input"
        />
      </div>

      <CvConsent labels={labels} checked={consent} noCv={noCv} onChange={fixed(setConsent)} />

      <ErrorNote text={error} />
      <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
        {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
        {busy ? (noCv ? f.sending : f.reading) : f.submit}
      </button>
      <p>
        {account.question}{' '}
        <Link href="/account/sign-in" className="link inline-flex min-h-11 items-center">{account.signIn}</Link>
      </p>
    </form>
  );
}
