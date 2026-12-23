'use client';

// The second step of every sign-in: the six digits from the email. Used by the sign-in pages and by the sign-up with a CV.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LoaderCircle } from 'lucide-react';
import ErrorNote from '@/components/jobs/ErrorNote';
import type { AuthLabels } from './labels';

const WAIT_SECONDS = 60;

/** `send` and `verify` give an error text, or null when it went well. */
export default function CodeForm({ labels, email, level, send, verify, onChangeEmail }: {
  labels: AuthLabels['code'];
  email: string;
  level: 1 | 2;
  send: () => Promise<string | null>;
  verify: (code: string) => Promise<string | null>;
  onChangeEmail: () => void;
}) {
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(WAIT_SECONDS);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const Title = level === 1 ? 'h1' : 'h2';

  // Focus moves to the new step, so keyboard and screen-reader users notice it.
  useEffect(() => input.current?.focus(), []);

  useEffect(() => {
    if (!wait) return;
    const timer = window.setTimeout(() => setWait((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  async function check(value: string) {
    if (busy) return;
    setBusy(true);
    setNotice('');
    const problem = await verify(value);
    setError(problem);
    if (problem) setCode('');
    setBusy(false);
  }

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void check(code);
      }}
      noValidate
      className="space-y-6"
    >
      <div>
        <Title className={`${level === 1 ? 'type-section' : 'type-h2'} text-primary`}>{labels.title}</Title>
        <p className="type-body-lg mt-4 break-words">{labels.text.replace('{email}', () => email)}</p>
      </div>
      <div>
        <label htmlFor="account-code" className="field-label">{labels.label}</label>
        <input
          id="account-code"
          ref={input}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-describedby="account-code-hint"
          value={code}
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, '').slice(0, 6);
            setCode(next);
            // All six digits are there: nothing more to press.
            if (next.length === 6 && next !== code) void check(next);
          }}
          className="field-input h-16 text-center text-[28px]! font-bold tracking-[0.4em] tabular-nums"
        />
        <p id="account-code-hint" className="type-small mt-2 text-muted">{labels.hint}</p>
      </div>
      <ErrorNote text={error} />
      <button type="submit" disabled={busy} className="btn-primary w-full">
        {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
        {labels.submit}
      </button>
      <p className="tint-sky type-small rounded-control p-4 text-ink">{labels.spam}</p>
      <div className="flex flex-wrap gap-x-6">
        <button
          type="button"
          disabled={busy || wait > 0}
          onClick={async () => {
            setBusy(true);
            const problem = await send();
            setBusy(false);
            setError(problem);
            setNotice(problem ? '' : labels.sent);
            if (!problem) setWait(WAIT_SECONDS);
            setCode('');
            input.current?.focus();
          }}
          className="link min-h-11 cursor-pointer tabular-nums disabled:cursor-default disabled:text-muted disabled:no-underline"
        >
          {labels.again}{wait > 0 && ` (${wait})`}
        </button>
        <button type="button" onClick={onChangeEmail} className="link min-h-11 cursor-pointer">{labels.change}</button>
      </div>
      <p role="status" className="font-medium text-success empty:hidden">{notice}</p>
    </form>
  );
}
