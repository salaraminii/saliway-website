'use client';

// All jobs of the person: filter, order, own jobs, and the list for the activity report.
import { useEffect, useId, useState, type FormEvent } from 'react';
import { ChevronDown, Copy, Download, Plus } from 'lucide-react';
import ErrorNote from '@/components/jobs/ErrorNote';
import { APPLIED_STATUSES, JOB_STATUSES, type JobMatch } from '@/lib/jobs/types';
import { csv, download } from './files';
import JobCard from './JobCard';
import { panelError, type PanelLabels } from './labels';
import type { Act, JobFilter, Me, Track } from './types';

type Props = {
  t: PanelLabels;
  locale: 'sv' | 'en';
  me: Me;
  busy: string | null;
  error: string | null;
  act: Act;
  track: Track;
  filter: JobFilter;
  setFilter: (filter: JobFilter) => void;
  /** A job to scroll to, chosen on the overview. */
  target: string | null;
};

const SORTS = ['newest', 'score', 'deadline'] as const;
type Sort = (typeof SORTS)[number];

const ORDER: Record<Sort, (a: JobMatch, b: JobMatch) => number> = {
  newest: () => 0, // the server already sends the newest day first
  score: (a, b) => (b.score ?? 0) - (a.score ?? 0),
  deadline: (a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999'),
};

export default function JobsTab({ t, locale, me, busy, error, act, track, filter, setFilter, target }: Props) {
  const [sort, setSort] = useState<Sort>('newest');
  const id = useId();
  const count = (f: JobFilter) => me.matches.filter((m) => (f === 'all' ? m.status !== 'not_relevant' : m.status === f)).length;
  // The four steps of the way are always there. The others show up when they hold a job.
  const filters = [...JOB_STATUSES.filter((s) => ['new', 'saved', 'applied', 'interview'].includes(s) || count(s) > 0), 'all' as const];
  const shown = me.matches.filter((m) => (filter === 'all' ? m.status !== 'not_relevant' : m.status === filter)).sort(ORDER[sort]);
  const empty = t.jobsTab.empty;

  useEffect(() => {
    if (!target) return;
    const card = document.getElementById(`job-${target}`);
    card?.scrollIntoView({ block: 'start' });
    card?.focus({ preventScroll: true });
  }, [target]);

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
      <section>
        <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-4">
          <div role="group" aria-label={t.jobs.page.filterLabel} className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`min-h-11 cursor-pointer rounded-control border px-3 font-medium ${filter === f ? 'border-secondary bg-secondary text-white' : 'border-line bg-white text-primary hover:border-secondary'}`}
              >
                {t.groups[f]} ({count(f)})
              </button>
            ))}
          </div>
          {shown.length > 1 && (
            <div className="relative">
              <label htmlFor={`${id}-sort`} className="sr-only">{t.jobsTab.sort}</label>
              <select id={`${id}-sort`} value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field-input min-h-11! py-2!">
                {SORTS.map((s) => <option key={s} value={s}>{t.jobsTab.sorts[s]}</option>)}
              </select>
              <ChevronDown size={20} strokeWidth={2} aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink" />
            </div>
          )}
        </div>
        <div className="mt-4"><ErrorNote text={error} /></div>
        {shown.length === 0 ? (
          <p className="card mt-2">{filter in empty ? empty[filter as keyof typeof empty] : empty.other}</p>
        ) : (
          <ul className="mt-2 space-y-4">
            {shown.map((job) => (
              <JobCard key={job.id} t={t} locale={locale} job={job} today={me.today} busy={busy !== null} track={track} onRemove={() => void act('remove-job', { id: job.id })} />
            ))}
          </ul>
        )}
        <p className="type-small mt-4 text-muted">{t.jobs.page.ai}</p>
      </section>

      <div className="space-y-10">
        <AddJob t={t} busy={busy} act={act} />
        <Report t={t} locale={locale} me={me} />
      </div>
    </div>
  );
}

function AddJob({ t, busy, act }: { t: PanelLabels; busy: string | null; act: Act }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const id = useId();
  const a = t.add;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const job = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (!job.headline.trim()) return setError(panelError(t, 'headline'));
    if (job.url.trim() && !job.url.trim().startsWith('https://')) return setError(panelError(t, 'url'));
    setError(null);
    if (!(await act('add-job', job))) return;
    form.reset();
    setOpen(false);
    setDone(true);
  }

  const field = (name: string, label: string, type = 'text', max = 120) => (
    <div>
      <label htmlFor={`${id}-${name}`} className="field-label">{label}</label>
      <input id={`${id}-${name}`} name={name} type={type} maxLength={type === 'date' ? undefined : max} inputMode={type === 'url' ? 'url' : undefined} className="field-input" />
    </div>
  );

  return (
    <section>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-form`}
        onClick={() => {
          setOpen(!open);
          setDone(false);
        }}
        className="btn-light w-full cursor-pointer"
      >
        <Plus size={20} strokeWidth={2} aria-hidden />
        {a.open}
      </button>
      <p role="status" className="mt-3 font-medium text-success empty:hidden">{done ? a.done : ''}</p>
      <form id={`${id}-form`} hidden={!open} onSubmit={submit} noValidate className="mt-5 space-y-5">
        <p>{a.text}</p>
        {field('headline', a.headline, 'text', 200)}
        {field('employer', a.employer)}
        {field('place', a.place, 'text', 60)}
        {field('url', a.url, 'url', 500)}
        {field('deadline', a.deadline, 'date')}
        <div>
          <label htmlFor={`${id}-status`} className="field-label">{t.jobsTab.status}</label>
          <div className="relative">
            <select id={`${id}-status`} name="status" defaultValue="saved" className="field-input">
              {JOB_STATUSES.filter((s) => s !== 'new' && s !== 'not_relevant').map((s) => <option key={s} value={s}>{t.steps[s]}</option>)}
            </select>
            <ChevronDown size={20} strokeWidth={2} aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink" />
          </div>
        </div>
        <ErrorNote text={error} />
        <button type="submit" disabled={busy !== null} className="btn-primary w-full">{a.submit}</button>
      </form>
    </section>
  );
}

/** The applications of one month, for the activity report that Arbetsförmedlingen asks for. */
function Report({ t, locale, me }: { t: PanelLabels; locale: 'sv' | 'en'; me: Me }) {
  const id = useId();
  const applied = me.matches
    .filter((m) => APPLIED_STATUSES.includes(m.status) && m.applied_on)
    .sort((a, b) => a.applied_on!.localeCompare(b.applied_on!));
  const thisMonth = me.today.slice(0, 7);
  const before = new Date(Date.parse(`${thisMonth}-01T12:00:00Z`) - 86_400_000).toISOString().slice(0, 7);
  const months = [...new Set([thisMonth, before, ...applied.map((m) => m.applied_on!.slice(0, 7))])].sort().reverse();
  // Until the 14th the report is about the month before.
  const [month, setMonth] = useState(Number(me.today.slice(8)) <= 14 ? before : thisMonth);
  const [notice, setNotice] = useState('');
  const jobs = applied.filter((m) => m.applied_on!.startsWith(month));
  const r = t.report;
  const rows = [
    [r.columns.day, r.columns.job, r.columns.employer, r.columns.place],
    ...jobs.map((m) => [m.applied_on!, m.headline, m.employer, m.place]),
  ];
  const name = (m: string) => new Date(`${m}-01T12:00:00Z`).toLocaleDateString(locale === 'sv' ? 'sv-SE' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

  return (
    <section aria-labelledby={`${id}-title`} className="tint-sky rounded-card p-5 md:p-6">
      <h2 id={`${id}-title`} className="type-h3 text-primary">{r.title}</h2>
      <p className="mt-2">{r.text}</p>
      <label htmlFor={`${id}-month`} className="field-label mt-5">{r.month}</label>
      <div className="relative">
        <select
          id={`${id}-month`}
          value={month}
          onChange={(e) => {
            setMonth(e.target.value);
            setNotice('');
          }}
          className="field-input"
        >
          {months.map((m) => <option key={m} value={m}>{name(m)}</option>)}
        </select>
        <ChevronDown size={20} strokeWidth={2} aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink" />
      </div>
      {jobs.length === 0 ? (
        <p className="mt-5">{r.empty}</p>
      ) : (
        <>
          <ul className="mt-5 border-b border-secondary-light">
            {jobs.map((m) => (
              <li key={m.id} className="border-t border-secondary-light py-3">
                <p lang="sv" className="font-semibold break-words text-primary">{m.headline}</p>
                <p className="type-small break-words">{[m.employer, m.place, m.applied_on].filter(Boolean).join(' · ')}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(rows.map((x) => x.join('\t')).join('\n'));
                  setNotice(r.copied);
                } catch {
                  setNotice(t.errors.copy);
                }
              }}
              className="btn-light cursor-pointer"
            >
              <Copy size={18} strokeWidth={2} aria-hidden />
              {r.copy}
            </button>
            <button type="button" onClick={() => download(`saliway-${month}.csv`, 'text/csv;charset=utf-8', csv(rows))} className="btn-light cursor-pointer">
              <Download size={18} strokeWidth={2} aria-hidden />
              {r.download}
            </button>
          </div>
          <p role="status" className="mt-3 font-medium text-primary empty:hidden">{notice}</p>
        </>
      )}
    </section>
  );
}
