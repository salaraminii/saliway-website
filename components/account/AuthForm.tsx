'use client';

// Sign in and create an account: an email address, then a code from the email. No password.
// The two pages use the same steps. The sign-up page also asks for a name and the consent before the code is sent.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ExternalLink, LoaderCircle } from 'lucide-react';
import ErrorNote from '@/components/jobs/ErrorNote';
import { post } from '@/components/jobs/labels';
import { Link, useRouter } from '@/i18n/navigation';
import { JOB_LIMITS } from '@/lib/jobs/types';
import type { AuthLabels } from './labels';
import { accountChanged, useSignedIn } from './useSignedIn';

const WAIT_SECONDS = 60;

export default function AuthForm({ mode, labels, locale }: { mode: 'in' | 'up'; labels: AuthLabels; locale: 'sv' | 'en' }) {
  const t = mode === 'in' ? labels.signIn : labels.signUp;
  const router = useRouter();
  const signedIn = useSignedIn();
  const [step, setStep] = useState<'email' | 'code' | 'fresh'>('email');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [code, setCode] = useState('');
  const [ticket, setTicket] = useState('');
  const [wait, setWait] = useState(0);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const codeInput = useRef<HTMLInputElement>(null);

  // Already signed in: go straight to the account.
  useEffect(() => {
    if (signedIn) router.replace('/account');
  }, [signedIn, router]);

  // A new step: focus moves with it, so keyboard and screen-reader users notice it.
  useEffect(() => {
    if (step === 'code') codeInput.current?.focus();
    if (step === 'fresh') heading.current?.focus();
  }, [step]);

  useEffect(() => {
    if (!wait) return;
    const timer = window.setTimeout(() => setWait((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  const fail = (key: unknown) => {
    setError(typeof key === 'string' && key in labels.errors ? labels.errors[key as keyof AuthLabels['errors']] : labels.unavailable);
    return false;
  };

  async function send(body: object): Promise<Record<string, unknown> | null> {
    if (busy) return null;
    setBusy(true);
    setError(null);
    setNotice('');
    const answer = await post('/api/account', { ...body, locale });
    setBusy(false);
    if (answer.error) {
      if (answer.error === 'expired') setStep('email');
      fail(answer.error);
      return null;
    }
    return answer;
  }

  async function askCode(): Promise<boolean> {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return fail('email');
    if (mode === 'up' && !consent) return fail('consent');
    if (!(await send({ action: 'code', email: email.trim(), website }))) return false;
    setWait(WAIT_SECONDS);
    setCode('');
    return true;
  }

  async function verify(value: string) {
    if (!/^\d{6}$/.test(value)) return fail('code');
    const answer = await send({ action: 'verify', email: email.trim(), code: value, name: name.trim(), consent: mode === 'up' && consent });
    if (!answer) return setCode('');
    if (typeof answer.ticket === 'string') {
      setTicket(answer.ticket);
      setStep('fresh');
      return;
    }
    accountChanged();
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (step === 'email') {
      if (await askCode()) setStep('code');
    } else if (step === 'code') {
      await verify(code);
    } else {
      if (!consent) return fail('consent');
      if (await send({ action: 'create', ticket, name: name.trim(), consent })) accountChanged();
    }
  }

  const button = (text: string) => (
    <button type="submit" disabled={busy} className="btn-primary w-full">
      {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
      {text}
    </button>
  );

  const nameField = (
    <div>
      <label htmlFor="account-name" className="field-label">{labels.signUp.name}</label>
      <input id="account-name" type="text" autoComplete="given-name" maxLength={JOB_LIMITS.name} value={name} onChange={(e) => setName(e.target.value)} className="field-input" />
    </div>
  );

  const consentField = (
    <div className="flex items-start gap-3">
      <input id="account-consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-6 w-6 shrink-0 accent-secondary" />
      <p>
        <label htmlFor="account-consent">{labels.consent}</label>{' '}
        <Link href="/privacy" target="_blank" rel="noopener" className="link inline-flex items-center gap-1">
          {labels.privacyLink}
          <span className="sr-only"> {labels.newTab}</span>
          <ExternalLink size={16} strokeWidth={2} aria-hidden />
        </Link>
      </p>
    </div>
  );

  const top = (title: string, lead: ReactNode) => (
    <div>
      <h1 ref={heading} tabIndex={-1} className="type-section text-primary outline-none">{title}</h1>
      <p className="type-body-lg mt-4 break-words">{lead}</p>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {step === 'email' && (
        <>
          {top(t.title, t.lead)}
          <div>
            <label htmlFor="account-email" className="field-label">{labels.signIn.email}</label>
            <input
              id="account-email"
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
          {mode === 'up' && nameField}
          {mode === 'up' && consentField}
          <div className="honeypot" aria-hidden="true">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </div>
          <ErrorNote text={error} />
          {button(t.submit)}
          <p>
            {t.other}{' '}
            <Link href={mode === 'in' ? '/account/sign-up' : '/account/sign-in'} className="link inline-flex min-h-11 items-center">{t.otherLink}</Link>
          </p>
        </>
      )}

      {step === 'code' && (
        <>
          {top(labels.code.title, labels.code.text.replace('{email}', () => email.trim()))}
          <div>
            <label htmlFor="account-code" className="field-label">{labels.code.label}</label>
            <input
              id="account-code"
              ref={codeInput}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              aria-describedby="account-code-hint"
              value={code}
              onChange={(e) => {
                const next = e.target.value.replace(/\D/g, '').slice(0, 6);
                setCode(next);
                // All six digits are there: nothing more to press.
                if (next.length === 6 && next !== code) void verify(next);
              }}
              className="field-input h-16 text-center text-[28px]! font-bold tracking-[0.4em] tabular-nums"
            />
            <p id="account-code-hint" className="type-small mt-2 text-muted">{labels.code.hint}</p>
          </div>
          <ErrorNote text={error} />
          {button(labels.code.submit)}
          <div className="flex flex-wrap gap-x-6">
            <button
              type="button"
              disabled={busy || wait > 0}
              onClick={async () => {
                if (await askCode()) setNotice(labels.code.sent);
                codeInput.current?.focus();
              }}
              className="link min-h-11 cursor-pointer tabular-nums disabled:cursor-default disabled:text-muted disabled:no-underline"
            >
              {labels.code.again}{wait > 0 && ` (${wait})`}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep('email');
                setError(null);
              }}
              className="link min-h-11 cursor-pointer"
            >
              {labels.code.change}
            </button>
          </div>
          <p role="status" className="font-medium text-success">{notice}</p>
        </>
      )}

      {step === 'fresh' && (
        <>
          {top(labels.fresh.title, labels.fresh.text.replace('{email}', () => email.trim()))}
          {nameField}
          {consentField}
          <ErrorNote text={error} />
          {button(labels.signUp.submit)}
        </>
      )}
    </form>
  );
}
