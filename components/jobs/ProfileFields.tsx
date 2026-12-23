'use client';

// The profile and the filters. Used in the sign-up (step 2) and on the personal page.
import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, Plus, X } from 'lucide-react';
import { EXPLAIN_LANGS, JOB_LIMITS, REGIONS, WORKTIMES, type ExplainLang, type JobFilters, type JobProfile, type Worktime } from '@/lib/jobs/types';
import { LANG_NAMES, type JobsLabels } from './labels';

export type Settings = { profile: JobProfile; filters: JobFilters; lang: ExplainLang };

/** Lists are edited as text with commas. The text is kept while the person types; the list is updated at the same time. */
function ListInput({ id, value, onChange, describedBy, max }: {
  id: string; value: string[]; onChange: (v: string[]) => void; describedBy?: string; max: number;
}) {
  const [text, setText] = useState(value.join(', '));
  return (
    <input
      id={id}
      type="text"
      className="field-input"
      aria-describedby={describedBy}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split(',').map((s) => s.trim()).filter(Boolean).slice(0, max));
      }}
    />
  );
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-6 w-6 shrink-0 accent-secondary" />
      <span>{children}</span>
    </label>
  );
}

export default function ProfileFields({ labels, value, onChange }: { labels: JobsLabels; value: Settings; onChange: (v: Settings) => void }) {
  const t = labels.profile;
  const id = useId();
  const [newTitle, setNewTitle] = useState('');
  const { profile, filters } = value;
  const setProfile = (p: Partial<JobProfile>) => onChange({ ...value, profile: { ...profile, ...p } });
  const setFilters = (f: Partial<JobFilters>) => onChange({ ...value, filters: { ...filters, ...f } });

  const addTitle = () => {
    const title = newTitle.trim().slice(0, JOB_LIMITS.title);
    if (!title || profile.titles.length >= JOB_LIMITS.titles) return;
    if (!profile.titles.some((x) => x.toLowerCase() === title.toLowerCase())) setProfile({ titles: [...profile.titles, title] });
    setNewTitle('');
  };

  const lists = [
    ['skills', JOB_LIMITS.list],
    ['certificates', 12],
    ['education', 8],
    ['languages', 10],
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor={`${id}-title`} className="field-label">{t.titles}</label>
        <p id={`${id}-title-hint`} className="type-small mb-3 text-muted">{t.titlesHint}</p>
        {profile.titles.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2">
            {profile.titles.map((title) => (
              <li key={title} className="tint-sky flex items-center rounded-control pl-3 font-medium text-primary">
                {title}
                <button
                  type="button"
                  aria-label={t.remove.replace('{title}', title)}
                  onClick={() => setProfile({ titles: profile.titles.filter((x) => x !== title) })}
                  className="inline-flex h-11 w-11 items-center justify-center"
                >
                  <X size={18} strokeWidth={2} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        {profile.titles.length < JOB_LIMITS.titles && (
          <div className="flex gap-2">
            <input
              id={`${id}-title`}
              type="text"
              lang="sv"
              className="field-input"
              aria-describedby={`${id}-title-hint`}
              maxLength={JOB_LIMITS.title}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onBlur={addTitle}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return;
                e.preventDefault();
                addTitle();
              }}
            />
            <button type="button" onClick={addTitle} aria-label={t.addTitle} className="btn-secondary shrink-0">
              <Plus size={20} strokeWidth={2} aria-hidden />
            </button>
          </div>
        )}
      </div>

      <div>
        <label htmlFor={`${id}-goal`} className="field-label">{t.goal}</label>
        <input
          id={`${id}-goal`}
          type="text"
          dir="auto"
          className="field-input"
          aria-describedby={`${id}-goal-hint`}
          maxLength={JOB_LIMITS.goal}
          value={profile.goal}
          onChange={(e) => setProfile({ goal: e.target.value })}
        />
        <p id={`${id}-goal-hint`} className="type-small mt-2 text-muted">{t.goalHint}</p>
      </div>

      <fieldset>
        <legend className="field-label">{t.where}</legend>
        <p className="type-small mb-2 text-muted">{t.allSweden}</p>
        <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
          {REGIONS.map(([code, name]) => (
            <Check
              key={code}
              checked={filters.regions.includes(code)}
              onChange={(on) => setFilters({ regions: on ? [...filters.regions, code] : filters.regions.filter((c) => c !== code) })}
            >
              {name}
            </Check>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${id}-towns`} className="field-label">{t.towns}</label>
        <ListInput id={`${id}-towns`} value={filters.towns} max={JOB_LIMITS.towns} describedBy={`${id}-towns-hint`} onChange={(towns) => setFilters({ towns })} />
        <p id={`${id}-towns-hint`} className="type-small mt-2 text-muted">{t.townsHint}</p>
      </div>

      <div>
        <Check checked={filters.remote} onChange={(remote) => setFilters({ remote })}>{t.remote}</Check>
        <Check checked={filters.noExperience} onChange={(noExperience) => setFilters({ noExperience })}>{t.noExperience}</Check>
        <Check checked={filters.licence} onChange={(licence) => setFilters({ licence })}>{t.licence}</Check>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-worktime`} className="field-label">{t.worktime}</label>
          <div className="relative">
            <select id={`${id}-worktime`} className="field-input" value={filters.worktime} onChange={(e) => setFilters({ worktime: e.target.value as Worktime })}>
              {WORKTIMES.map((w) => <option key={w} value={w}>{t.worktimes[w]}</option>)}
            </select>
            <ChevronDown size={20} strokeWidth={2} aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink" />
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-lang`} className="field-label">{t.lang}</label>
          <div className="relative">
            <select id={`${id}-lang`} className="field-input" value={value.lang} onChange={(e) => onChange({ ...value, lang: e.target.value as ExplainLang })}>
              {EXPLAIN_LANGS.map((l) => <option key={l} value={l} lang={l}>{LANG_NAMES[l]}</option>)}
            </select>
            <ChevronDown size={20} strokeWidth={2} aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink" />
          </div>
        </div>
      </div>

      {lists.map(([key, max]) => (
        <div key={key}>
          <label htmlFor={`${id}-${key}`} className="field-label">{t[key]}</label>
          <ListInput id={`${id}-${key}`} value={profile[key]} max={max} describedBy={`${id}-list-hint`} onChange={(v) => setProfile({ [key]: v })} />
        </div>
      ))}
      <p id={`${id}-list-hint`} className="type-small text-muted">{t.listHint}</p>

      <div>
        <label htmlFor={`${id}-years`} className="field-label">{t.years}</label>
        <input
          id={`${id}-years`}
          type="number"
          inputMode="numeric"
          min={0}
          max={60}
          className="field-input max-w-32"
          value={profile.experienceYears}
          onChange={(e) => setProfile({ experienceYears: Math.min(60, Math.max(0, Number(e.target.value) || 0)) })}
        />
      </div>
    </div>
  );
}
