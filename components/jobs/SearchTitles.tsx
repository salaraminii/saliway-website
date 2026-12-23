'use client';

// The job titles we search for, in two groups side by side (client request 2026-12-23):
// what the AI chose from the CV, and what the person adds, for example to change career.
// Without a CV there is only the second group. The sign-up without a CV uses its field too (OwnTitles).
import { useId, useState } from 'react';
import { FileText, Plus, UserPen, X } from 'lucide-react';
import { JOB_LIMITS, type JobProfile } from '@/lib/jobs/types';
import type { JobsLabels } from './labels';

export function Chips({ titles, remove, onRemove }: { titles: string[]; remove: string; onRemove: (title: string) => void }) {
  if (!titles.length) return null;
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {titles.map((title) => (
        <li key={title} lang="sv" className="flex max-w-full items-center rounded-control border border-line bg-white pl-3 font-medium text-primary">
          <span className="min-w-0 break-words">{title}</span>
          <button
            type="button"
            aria-label={remove.replace('{title}', title)}
            onClick={() => onRemove(title)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control hover:text-secondary"
          >
            <X size={18} strokeWidth={2} aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Adds what the person wrote. Several titles can be written at once, with commas. */
export function withTitles(own: string[], text: string, known: string[] = []): string[] {
  const next = [...own];
  for (const part of text.split(',')) {
    const title = part.replace(/\s+/g, ' ').trim().slice(0, JOB_LIMITS.title);
    const double = [...known, ...next].some((x) => x.toLowerCase() === title.toLowerCase());
    if (title && !double && next.length < JOB_LIMITS.ownTitles) next.push(title);
  }
  return next;
}

/** The chosen titles, and a field for a new one. `text` is what is written but not added yet. */
export function OwnTitles({ labels, label, own, known, hintId, text, onText, onChange }: {
  labels: JobsLabels; label: string; own: string[]; known?: string[]; hintId: string;
  text: string; onText: (v: string) => void; onChange: (own: string[]) => void;
}) {
  const t = labels.profile;
  const id = useId();
  const add = () => {
    const next = withTitles(own, text, known);
    onText('');
    if (next.length !== own.length) onChange(next);
  };
  return (
    <>
      <Chips titles={own} remove={t.remove} onRemove={(x) => onChange(own.filter((y) => y !== x))} />
      {own.length < JOB_LIMITS.ownTitles && (
        <div className="mt-4">
          <label htmlFor={`${id}-own`} className="field-label">{label}</label>
          <div className="flex gap-2">
            <input
              id={`${id}-own`}
              type="text"
              lang="sv"
              className="field-input min-w-0"
              aria-describedby={hintId}
              maxLength={JOB_LIMITS.title * 2}
              value={text}
              onChange={(e) => onText(e.target.value)}
              onBlur={add}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return;
                e.preventDefault();
                add();
              }}
            />
            <button type="button" onClick={add} aria-label={t.addTitle} className="btn-secondary shrink-0 bg-white">
              <Plus size={20} strokeWidth={2} aria-hidden />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default function SearchTitles({ labels, profile, place, hasCv, onChange }: {
  labels: JobsLabels; profile: JobProfile; place: string; hasCv: boolean; onChange: (p: JobProfile) => void;
}) {
  const t = labels.profile;
  const id = useId();
  const [text, setText] = useState('');
  const { titles, ownTitles } = profile;
  const own = (
    <OwnTitles labels={labels} label={t.ownLabel} own={ownTitles} known={titles} hintId={`${id}-hint`} text={text} onText={setText} onChange={(next) => onChange({ ...profile, ownTitles: next })} />
  );

  if (!hasCv && !titles.length) {
    return (
      <div className="tint-sky mt-5 rounded-card p-5">
        <p id={`${id}-hint`} className="type-small">{t.searchHint}</p>
        {own}
        <p className="type-small mt-4 font-medium text-primary">{place}</p>
      </div>
    );
  }

  return (
    <div className="mt-5 grid gap-4 md:grid-cols-2">
      <div className="tint-mist rounded-card p-5">
        <h3 className="flex items-center gap-2 font-semibold text-primary">
          <FileText size={20} strokeWidth={2} className="shrink-0 text-secondary" aria-hidden />
          {t.titles}
        </h3>
        <p className="type-small mt-1">{t.titlesHint}</p>
        <Chips titles={titles} remove={t.remove} onRemove={(x) => onChange({ ...profile, titles: titles.filter((y) => y !== x) })} />
        <p className="type-small mt-4 font-medium text-primary">{place}</p>
      </div>

      <div className="tint-sky rounded-card p-5">
        <h3 className="flex items-center gap-2 font-semibold text-primary">
          <UserPen size={20} strokeWidth={2} className="shrink-0 text-secondary" aria-hidden />
          {t.own}
        </h3>
        <p id={`${id}-hint`} className="type-small mt-1">{t.ownHint}</p>
        {own}
      </div>
    </div>
  );
}
