'use client';

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ChevronDown, CircleAlert, CircleCheck, Clock, ExternalLink } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { submitConsultation } from '@/app/[locale]/contact/actions';
import { SUMMARY_KEY } from '@/components/ChatWidget';
import {
  COMPANY_SIZES,
  LIMITS,
  initialFormState,
  type ErrorCode,
  type FieldName,
} from '@/lib/consultation';

export type ContactFormLabels = {
  name: string;
  email: string;
  company: string;
  companySize: string;
  companySizeChoose: string;
  message: string;
  consent: string;
  privacyLink: string;
  newTab: string;
  required: string;
  submit: string;
  sending: string;
  errors: Record<ErrorCode | 'summary', string>;
  successTitle: string;
  successText: string;
  failedText: string;
  failedLinkedin: string;
};

type Props = { labels: ContactFormLabels; locale: string; linkedinUrl: string; replyNote: string };

const FOCUS_ORDER: FieldName[] = ['name', 'email', 'company', 'message', 'consent'];

/** Turns "text <link>LinkedIn</link> text" into text with a real link. */
function withLink(text: string, href: string, newTab: string): ReactNode {
  const match = text.match(/^(.*)<link>(.*)<\/link>(.*)$/);
  if (!match) return text;
  return (
    <>
      {match[1]}
      <a href={href} target="_blank" rel="noopener noreferrer" className="link">
        {match[2]}
        <span className="sr-only"> {newTab}</span>
      </a>
      {match[3]}
    </>
  );
}

export default function ContactForm({ labels, locale, linkedinUrl, replyNote }: Props) {
  const [state, dispatch, pending] = useActionState(submitConsultation, initialFormState);
  const [values, setValues] = useState({ name: '', email: '', company: '', companySize: '', message: '' });
  const [consent, setConsent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  // Summary for Saliway, prefilled once; the visitor can change it. It comes from the website chat
  // (components/ChatWidget.tsx, sessionStorage) or from Sali in Telegram (?s= in the link, app/api/telegram/route.ts).
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const fromLink = url.searchParams.get('s');
      if (fromLink !== null) {
        url.searchParams.delete('s');
        window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      }
      const summary = fromLink?.trim() || sessionStorage.getItem(SUMMARY_KEY);
      if (!summary) return;
      sessionStorage.removeItem(SUMMARY_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from the URL and sessionStorage once after hydration
      setValues((v) => (v.message ? v : { ...v, message: summary.slice(0, LIMITS.message) }));
    } catch {}
  }, []);

  // Move focus to the result, so keyboard and screen-reader users notice it.
  useEffect(() => {
    if (state.status === 'invalid') {
      const first = FOCUS_ORDER.find((f) => state.errors[f]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    } else if (state.status === 'success') {
      successRef.current?.focus();
    } else if (state.status === 'failed') {
      alertRef.current?.focus();
    }
  }, [state]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const formData = new FormData(e.currentTarget);
    startTransition(() => dispatch(formData));
  }

  if (state.status === 'success') {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="card card-highlight outline-none">
        <CircleCheck size={32} strokeWidth={2} className="text-success" aria-hidden />
        <h2 className="type-h3 mt-4 text-primary">{labels.successTitle}</h2>
        <p className="mt-2">{labels.successText}</p>
      </div>
    );
  }

  const err = (field: FieldName) => state.errors[field];
  const errorId = (field: FieldName) => `cf-${field}-error`;
  const fieldProps = (field: FieldName) => ({
    id: `cf-${field}`,
    name: field,
    'aria-invalid': err(field) ? true : undefined,
    'aria-describedby': err(field) ? errorId(field) : undefined,
  });
  const set = (field: keyof typeof values) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

  const requiredMark = <span className="font-normal text-muted"> {labels.required}</span>;
  const errorText = (field: FieldName) => {
    const code = err(field);
    if (!code) return null;
    return (
      <p id={errorId(field)} className="field-error">
        <CircleAlert size={18} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
        <span>{labels.errors[code]}</span>
      </p>
    );
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-6">
      {state.status === 'invalid' && (
        <p role="alert" className="field-error mt-0">
          <CircleAlert size={18} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
          <span>{labels.errors.summary}</span>
        </p>
      )}

      <input type="hidden" name="locale" value={locale} />

      <div>
        <label htmlFor="cf-name" className="field-label">
          {labels.name}
          {requiredMark}
        </label>
        <input
          {...fieldProps('name')}
          type="text"
          autoComplete="name"
          required
          aria-required="true"
          maxLength={LIMITS.name}
          value={values.name}
          onChange={set('name')}
          className="field-input"
        />
        {errorText('name')}
      </div>

      <div>
        <label htmlFor="cf-email" className="field-label">
          {labels.email}
          {requiredMark}
        </label>
        <input
          {...fieldProps('email')}
          type="email"
          inputMode="email"
          required
          aria-required="true"
          autoComplete="email"
          spellCheck={false}
          maxLength={LIMITS.email}
          value={values.email}
          onChange={set('email')}
          className="field-input"
        />
        {errorText('email')}
      </div>

      <div>
        <label htmlFor="cf-company" className="field-label">
          {labels.company}
        </label>
        <input
          {...fieldProps('company')}
          type="text"
          autoComplete="organization"
          maxLength={LIMITS.company}
          value={values.company}
          onChange={set('company')}
          className="field-input"
        />
        {errorText('company')}
      </div>

      <div>
        <label htmlFor="cf-companySize" className="field-label">
          {labels.companySize}
        </label>
        <div className="relative">
          <select
            id="cf-companySize"
            name="companySize"
            value={values.companySize}
            onChange={set('companySize')}
            className="field-input"
          >
            <option value="">{labels.companySizeChoose}</option>
            {COMPANY_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <ChevronDown
            size={20}
            strokeWidth={2}
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink"
          />
        </div>
      </div>

      <div>
        <label htmlFor="cf-message" className="field-label">
          {labels.message}
          {requiredMark}
        </label>
        <textarea
          {...fieldProps('message')}
          rows={5}
          required
          aria-required="true"
          maxLength={LIMITS.message}
          value={values.message}
          onChange={set('message')}
          className="field-input"
        />
        {errorText('message')}
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            {...fieldProps('consent')}
            type="checkbox"
            required
            aria-required="true"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-6 w-6 shrink-0 accent-secondary"
          />
          <div>
            <label htmlFor="cf-consent">
              {labels.consent}
              {requiredMark}
            </label>{' '}
            {/* New tab, so the visitor does not lose what they wrote. */}
            <Link href="/privacy" target="_blank" rel="noopener" className="link inline-flex items-center gap-1">
              {labels.privacyLink}
              <span className="sr-only"> {labels.newTab}</span>
              <ExternalLink size={16} strokeWidth={2} aria-hidden />
            </Link>
          </div>
        </div>
        {errorText('consent')}
      </div>

      {/* Anti-spam field (brief 12). Hidden from people and screen readers. A checkbox, because the autofill of phones
          fills hidden text fields too, and then a real person looks like a script (2026-12-23). */}
      <div className="honeypot" aria-hidden="true">
        <input type="checkbox" name="extra-check" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === 'failed' && (
        <div ref={alertRef} tabIndex={-1} role="alert" className="card card-highlight border-l-error outline-none">
          <p className="flex gap-2 font-medium text-error">
            <CircleAlert size={20} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
            <span>{labels.failedText}</span>
          </p>
          <p className="mt-2">{withLink(labels.failedLinkedin, linkedinUrl, labels.newTab)}</p>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <button type="submit" disabled={pending} aria-disabled={pending} className="btn-primary w-full sm:w-auto">
          {pending ? labels.sending : labels.submit}
        </button>
        {/* Reply time next to the button (client request 2026-12-14) */}
        <p className="flex items-center gap-2 text-sm text-ink">
          <Clock size={16} strokeWidth={2} className="shrink-0 text-secondary" aria-hidden />
          {replyNote}
        </p>
      </div>
    </form>
  );
}
