'use client';

import { LoaderCircle } from 'lucide-react';
import { FilterFields, type Settings } from '@/components/jobs/ProfileFields';
import SearchTitles from '@/components/jobs/SearchTitles';
import { REGIONS } from '@/lib/jobs/types';
import type { PanelLabels } from './labels';
import type { Act, Me } from './types';

/** What we search for: job titles, places and working hours. After a change the person can search again at once. */
export default function SearchTab({ t, me, value, onChange, dirty, busy, act, onFound }: {
  t: PanelLabels; me: Me; value: Settings; onChange: (v: Settings) => void; dirty: boolean; busy: string | null; act: Act; onFound: () => void;
}) {
  const { towns, regions } = value.filters;
  const places = towns.length ? towns : REGIONS.filter(([c]) => regions.includes(c)).map(([, name]) => name);
  return (
    <div className="max-w-[860px] space-y-12">
      {me.canSearchNow && !dirty && (
        <section aria-labelledby="search-now" className="on-dark flex flex-col items-start gap-5 rounded-card bg-primary p-6 text-on-dark-muted sm:flex-row sm:items-center sm:justify-between md:p-8">
          <div>
            <h2 id="search-now" className="type-h3 text-white">{t.search.nowTitle}</h2>
            <p role="status" className="mt-1">{busy === 'search-now' ? t.search.nowBusy : t.search.nowText}</p>
          </div>
          <button
            type="button"
            disabled={busy !== null}
            onClick={async () => {
              if (await act('search-now')) onFound();
            }}
            className="btn-blue shrink-0 cursor-pointer"
          >
            {busy === 'search-now' && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
            {t.search.now}
          </button>
        </section>
      )}
      <section aria-labelledby="titles-title">
        <h2 id="titles-title" className="type-h2 text-primary">{t.jobs.page.searchTitle}</h2>
        <SearchTitles
          labels={t.jobs}
          profile={value.profile}
          hasCv={me.cvUpdatedAt !== null}
          place={t.jobs.page.place.replace('{places}', places.length ? places.join(', ') : t.jobs.page.allSweden)}
          onChange={(profile) => onChange({ ...value, profile })}
        />
      </section>
      <section aria-labelledby="filters-title">
        <h2 id="filters-title" className="type-h2 mb-5 text-primary">{t.search.filters}</h2>
        <FilterFields labels={t.jobs} value={value} onChange={onChange} />
      </section>
    </div>
  );
}
