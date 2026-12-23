'use client';

// Two groups of fields in the account: the filters of the search, and the profile from the CV
// (the job titles are in SearchTitles.tsx). The AI has already filled them in; changing them is optional.
import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { JOB_LIMITS, REGIONS, WORKTIMES, type JobFilters, type JobProfile, type Worktime } from '@/lib/jobs/types';
import { type JobsLabels } from './labels';

export type Settings = { profile: JobProfile; filters: JobFilters };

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

type Props = { labels: JobsLabels; value: Settings; onChange: (v: Settings) => void };

export function FilterFields({ labels, value, onChange }: Props) {
  const t = labels.profile;
  const id = useId();
  const { profile, filters } = value;
  const setProfile = (p: Partial<JobProfile>) => onChange({ ...value, profile: { ...profile, ...p } });
  const setFilters = (f: Partial<JobFilters>) => onChange({ ...value, filters: { ...filters, ...f } });

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor={`${id}-goal`} className="field-label">{t.goal}</label>
        <input
          id={`${id}-goal`}
          type="text"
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

      <div className="max-w-xs">
        <div>
          <label htmlFor={`${id}-worktime`} className="field-label">{t.worktime}</label>
          <div className="relative">
            <select id={`${id}-worktime`} className="field-input" value={filters.worktime} onChange={(e) => setFilters({ worktime: e.target.value as Worktime })}>
              {WORKTIMES.map((w) => <option key={w} value={w}>{t.worktimes[w]}</option>)}
            </select>
            <ChevronDown size={20} strokeWidth={2} aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkillFields({ labels, value, onChange }: Props) {
  const t = labels.profile;
  const id = useId();
  const { profile } = value;
  const setProfile = (p: Partial<JobProfile>) => onChange({ ...value, profile: { ...profile, ...p } });

  const lists = [
    ['skills', JOB_LIMITS.list],
    ['certificates', 12],
    ['education', 8],
    ['languages', 10],
  ] as const;

  return (
    <div className="space-y-6">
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
