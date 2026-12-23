'use client';

// Two groups of fields in the account: the filters of the search, and the profile from the CV
// (the job titles are in SearchTitles.tsx). The AI has already filled them in; changing them is optional.
import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { JOB_LIMITS, REGIONS, WORKTIMES, type JobFilters, type JobProfile, type Worktime } from '@/lib/jobs/types';
import { type JobsLabels } from './labels';
import { Chips } from './SearchTitles';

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

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-6 w-6 shrink-0 accent-secondary" />
      <span>{children}</span>
    </label>
  );
}

type Props = { labels: JobsLabels; value: Settings; onChange: (v: Settings) => void };

function Select({ id, value, onChange, options }: {
  id: string; value: string; onChange: (v: string) => void; options: (readonly [value: string, label: string])[];
}) {
  return (
    <div className="relative">
      <select id={id} className="field-input pr-12" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
      </select>
      <ChevronDown size={20} strokeWidth={2} aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink" />
    </div>
  );
}

function Towns({ labels, towns, onChange }: { labels: JobsLabels; towns: string[]; onChange: (v: string[]) => void }) {
  const t = labels.profile;
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">{t.towns}</label>
      <ListInput id={id} value={towns} max={JOB_LIMITS.towns} describedBy={`${id}-hint`} onChange={onChange} />
      <p id={`${id}-hint`} className="type-small mt-2 text-muted">{t.townsHint}</p>
    </div>
  );
}

function WorktimeField({ labels, value, onChange }: { labels: JobsLabels; value: Worktime; onChange: (v: Worktime) => void }) {
  const t = labels.profile;
  const id = useId();
  return (
    <div className="max-w-xs">
      <label htmlFor={id} className="field-label">{t.worktime}</label>
      <Select id={id} value={value} onChange={(v) => onChange(v as Worktime)} options={WORKTIMES.map((w) => [w, t.worktimes[w]] as const)} />
    </div>
  );
}

function FilterChecks({ labels, filters, onChange }: { labels: JobsLabels; filters: JobFilters; onChange: (f: JobFilters) => void }) {
  const t = labels.profile;
  return (
    <div>
      <Check checked={filters.remote} onChange={(remote) => onChange({ ...filters, remote })}>{t.remote}</Check>
      <Check checked={filters.noExperience} onChange={(noExperience) => onChange({ ...filters, noExperience })}>{t.noExperience}</Check>
      <Check checked={filters.licence} onChange={(licence) => onChange({ ...filters, licence })}>{t.licence}</Check>
      <p className="type-small text-muted">{t.licenceHint}</p>
    </div>
  );
}

const countyName = (code: string) => REGIONS.find(([c]) => c === code)?.[1] ?? code;

/** The filters in the sign-up without a CV: the same ones, but the counties are a list to open, so the form stays short on a phone. */
export function ShortFilterFields({ labels, filters, onChange }: { labels: JobsLabels; filters: JobFilters; onChange: (f: JobFilters) => void }) {
  const t = labels.profile;
  const id = useId();
  const { regions } = filters;
  return (
    <div className="space-y-6">
      <div>
        <label htmlFor={`${id}-county`} className="field-label">{t.where}</label>
        <Select
          id={`${id}-county`}
          value=""
          onChange={(code) => code && onChange({ ...filters, regions: [...regions, code] })}
          options={[['', regions.length ? t.addCounty : t.wholeCountry], ...REGIONS.filter(([code]) => !regions.includes(code))]}
        />
        <Chips
          titles={regions.map(countyName)}
          remove={t.remove}
          onRemove={(name) => {
            const next = regions.filter((code) => countyName(code) !== name);
            // The towns belong to the counties: without a county the field is not shown, so it must not work in secret.
            onChange({ ...filters, regions: next, towns: next.length ? filters.towns : [] });
          }}
        />
      </div>
      {regions.length > 0 && <Towns labels={labels} towns={filters.towns} onChange={(towns) => onChange({ ...filters, towns })} />}
      <WorktimeField labels={labels} value={filters.worktime} onChange={(worktime) => onChange({ ...filters, worktime })} />
      <FilterChecks labels={labels} filters={filters} onChange={onChange} />
    </div>
  );
}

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

      <Towns labels={labels} towns={filters.towns} onChange={(towns) => setFilters({ towns })} />
      <FilterChecks labels={labels} filters={filters} onChange={(next) => setFilters(next)} />
      <WorktimeField labels={labels} value={filters.worktime} onChange={(worktime) => setFilters({ worktime })} />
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
