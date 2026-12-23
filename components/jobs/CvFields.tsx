'use client';

// The CV (a PDF or pasted text) and the consent. Used by the sign-up for Job matching and by the account.
import { ExternalLink, FileText } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { JOB_LIMITS } from '@/lib/jobs/types';
import type { JobsLabels } from './labels';

export function CvFields({ labels, file, text, onFile, onText }: {
  labels: JobsLabels; file: File | null; text: string; onFile: (file: File | null) => void; onText: (text: string) => void;
}) {
  const f = labels.form;
  return (
    <div>
      <label htmlFor="cv-file" className="field-label">{f.fileLabel}</label>
      <div className="relative rounded-control border border-dashed border-muted bg-bg p-5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-secondary">
        <input
          id="cv-file"
          type="file"
          accept="application/pdf,.pdf"
          aria-describedby="cv-file-hint"
          onChange={(e) => onFile(e.target.files?.[0] ?? null)}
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
          <textarea id="cv-text" rows={6} maxLength={JOB_LIMITS.cvText} value={text} onChange={(e) => onText(e.target.value)} className="field-input" />
        </details>
      )}
    </div>
  );
}

/** noCv: the person chose job titles and filters instead, so there is nothing to say about a CV. */
export function CvConsent({ labels, checked, noCv = false, onChange }: { labels: JobsLabels; checked: boolean; noCv?: boolean; onChange: (v: boolean) => void }) {
  const f = labels.form;
  return (
    <div className="flex items-start gap-3">
      <input
        id="cv-consent"
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={noCv ? undefined : 'cv-consent-hint'}
        className="mt-0.5 h-6 w-6 shrink-0 accent-secondary"
      />
      <div>
        <label htmlFor="cv-consent">{noCv ? f.consentNoCv : f.consent}</label>{' '}
        <Link href="/privacy" target="_blank" rel="noopener" className="link inline-flex items-center gap-1">
          {f.privacyLink}
          <span className="sr-only"> {f.newTab}</span>
          <ExternalLink size={16} strokeWidth={2} aria-hidden />
        </Link>
        {!noCv && <p id="cv-consent-hint" className="type-small mt-2 text-muted">{f.consentHint}</p>}
      </div>
    </div>
  );
}
