'use client';

// Search without a CV (client request 2026-12-23): a checkbox under the CV field. When it is on, the person chooses job
// titles and filters instead of the CV. Used by the sign-up for Job matching and by an account without a search.
import { useId } from 'react';
import { JOB_LIMITS, NO_FILTERS, type JobFilters, type OwnSearch } from '@/lib/jobs/types';
import type { JobsLabels } from './labels';
import { ShortFilterFields } from './ProfileFields';
import { OwnTitles, withTitles } from './SearchTitles';

/** `text`: a title that is written but not added yet. It counts when the person sends the form. */
export type SearchDraft = OwnSearch & { text: string };
export const EMPTY_SEARCH: SearchDraft = { titles: [], text: '', filters: NO_FILTERS };
export const readySearch = (s: SearchDraft): OwnSearch => ({ titles: withTitles(s.titles, s.text), filters: s.filters });

export function NoCvSwitch({ labels, checked, onChange }: { labels: JobsLabels; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className={`flex items-start gap-3 rounded-control border p-4 ${checked ? 'border-secondary bg-white' : 'border-line bg-bg'}`}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={`${id}-hint`}
        className="mt-0.5 h-6 w-6 shrink-0 accent-secondary"
      />
      <div>
        <label htmlFor={id} className="font-medium text-primary">{labels.form.noCv}</label>
        <p id={`${id}-hint`} className="type-small mt-1 text-muted">{labels.form.noCvHint}</p>
      </div>
    </div>
  );
}

export function NoCvFields({ labels, value, onChange }: { labels: JobsLabels; value: SearchDraft; onChange: (v: SearchDraft) => void }) {
  const t = labels.profile;
  const id = useId();
  const setFilters = (filters: JobFilters) => onChange({ ...value, filters });
  const left = labels.form.suggestions.filter(({ title }) => !value.titles.some((x) => x.toLowerCase() === title.toLowerCase()));
  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="field-label">{t.goal}</legend>
        <p id={`${id}-hint`} className="type-small text-muted">{t.searchHint}</p>
        <OwnTitles
          labels={labels}
          label={t.ownLabel}
          own={value.titles}
          hintId={`${id}-hint`}
          text={value.text}
          onText={(text) => onChange({ ...value, text })}
          onChange={(titles) => onChange({ ...value, titles, text: '' })}
        />
        {left.length > 0 && value.titles.length < JOB_LIMITS.ownTitles && (
          <>
            <p className="type-small mt-4 font-medium text-primary">{labels.form.suggestionsTitle}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {left.map(({ title, label }) => (
                <li key={title}>
                  <button
                    type="button"
                    onClick={() => onChange({ ...value, titles: withTitles(value.titles, title) })}
                    className="min-h-11 cursor-pointer rounded-control border border-line bg-white px-3 text-left font-medium text-secondary transition-colors hover:border-secondary"
                  >
                    + {label}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </fieldset>
      <ShortFilterFields labels={labels} filters={value.filters} onChange={setFilters} />
    </div>
  );
}
