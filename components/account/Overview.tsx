'use client';

// The first page of the account: one clear next step, the way from a new job to an interview, and what is new.
import { ArrowRight, LoaderCircle } from 'lucide-react';
import ErrorNote from '@/components/jobs/ErrorNote';
import { hasSearch, REGIONS, type JobMatch } from '@/lib/jobs/types';
import CvForm from './CvForm';
import { longDay, type PanelLabels } from './labels';
import PathLine from './PathLine';
import { daysBetween, type Act, type JobFilter, type Me, type Tab } from './types';

type Props = {
  t: PanelLabels;
  locale: 'sv' | 'en';
  me: Me;
  busy: string | null;
  error: string | null;
  act: Act;
  go: (tab: Tab) => void;
  showJobs: (filter: JobFilter, job?: string) => void;
  reload: () => Promise<void>;
};

/** A saved job is urgent this many days before the last day. */
const SOON = 4;
/** After this many days without an answer it is a good moment to follow up, and later than that it is too late. */
const FOLLOW_UP = [8, 30] as const;

type Step = { title: string; text: string; button?: string; run?: () => void };

function nextStep({ t, locale, me, act, go, showJobs }: Props): Step {
  const n = t.next;
  const fill = (text: string, job: JobMatch, day: string) => text.replace('{day}', longDay(locale, day)).replace('{job}', () => job.headline);
  if (!me.active) return { ...n.paused, run: () => void act('resume') };
  const urgent = me.matches
    .filter((m) => m.status === 'saved' && m.deadline && m.deadline >= me.today && daysBetween(me.today, m.deadline) <= SOON)
    .sort((a, b) => a.deadline!.localeCompare(b.deadline!))[0];
  if (urgent) {
    return { title: fill(n.deadline.title, urgent, urgent.deadline!), text: fill(n.deadline.text, urgent, urgent.deadline!), button: n.deadline.button, run: () => showJobs('saved', urgent.id) };
  }
  const fresh = me.matches.filter((m) => m.status === 'new').length;
  if (fresh) return { title: fresh === 1 ? n.fresh.titleOne : n.fresh.title.replace('{count}', String(fresh)), text: n.fresh.text, button: n.fresh.button, run: () => showJobs('new') };
  const quiet = me.matches
    .filter((m) => m.status === 'applied' && m.applied_on && daysBetween(m.applied_on, me.today) >= FOLLOW_UP[0] && daysBetween(m.applied_on, me.today) <= FOLLOW_UP[1])
    .sort((a, b) => a.applied_on!.localeCompare(b.applied_on!))[0];
  if (quiet) return { title: n.follow.title, text: fill(n.follow.text, quiet, quiet.applied_on!), button: n.follow.button, run: () => showJobs('applied', quiet.id) };
  if (!me.profile.ownTitles.length) return { ...n.search, run: () => go('search') };
  return n.done;
}

function Rows({ jobs, right, onOpen }: { jobs: JobMatch[]; right: (job: JobMatch) => string; onOpen: (job: JobMatch) => void }) {
  return (
    <ul className="mt-5 border-b border-line">
      {jobs.map((job) => (
        <li key={job.id} className="border-t border-line">
          <button type="button" onClick={() => onOpen(job)} className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-control py-4 text-left">
            <span className="min-w-0">
              <span lang="sv" className="block font-semibold break-words text-primary transition-colors group-hover:text-secondary">{job.headline}</span>
              <span className="type-small mt-0.5 block break-words text-muted">{[job.employer, job.place].filter(Boolean).join(' · ')}</span>
            </span>
            <span className="type-small shrink-0 font-medium text-primary">{right(job)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function Overview(props: Props) {
  const { t, locale, me, busy, error, act, go, showJobs, reload } = props;
  const count = (status: JobMatch['status']) => me.matches.filter((m) => m.status === status).length;
  const path = (
    <section aria-labelledby="path-title" className="tint-sky flex flex-col rounded-card p-5 md:p-8">
      <h2 id="path-title" className="type-h3 text-primary">{t.pathTitle}</h2>
      <PathLine
        className="my-auto pt-6"
        steps={(['new', 'saved', 'applied', 'interview'] as const).map((key) => ({ key, label: t.groups[key], count: count(key) }))}
        wrap={(step, children, className) => (
          <button type="button" onClick={() => showJobs(step.key as JobFilter)} className={`${className} cursor-pointer hover:[&>span:last-child]:text-secondary`}>
            {children}
          </button>
        )}
      />
    </section>
  );

  if (!hasSearch(me.profile)) {
    return (
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8">
        <section aria-labelledby="cv-first" className="card p-6 md:p-8">
          <p className="type-eyebrow text-secondary">{t.next.label}</p>
          <h2 id="cv-first" className="type-h2 mt-2 text-primary">{t.next.cv.title}</h2>
          <p className="mt-2 mb-6">{t.next.cv.text}</p>
          <CvForm t={t} first onDone={reload} />
        </section>
        {path}
      </div>
    );
  }

  if (!me.started) {
    return (
      <section className="card p-6 md:p-8">
        <h2 className="type-h2 flex items-center gap-4 text-primary">
          {busy === 'start' && <LoaderCircle size={28} className="shrink-0 animate-spin text-secondary" aria-hidden />}
          {me.active ? t.jobs.page.startTitle : t.next.paused.title}
        </h2>
        <p role="status" className="mt-3">{busy === 'start' ? t.jobs.page.startText : ''}</p>
        <ErrorNote text={error} />
        {busy === null && (
          <button type="button" onClick={() => void act(me.active ? 'start' : 'resume')} className="btn-primary mt-5">
            {me.active ? t.jobs.page.retry : t.next.paused.button}
          </button>
        )}
      </section>
    );
  }

  const step = nextStep(props);
  const deadlines = me.matches
    .filter((m) => m.status === 'saved' && m.deadline && m.deadline >= me.today && daysBetween(me.today, m.deadline) <= 14)
    .sort((a, b) => a.deadline!.localeCompare(b.deadline!))
    .slice(0, 4);
  const latest = me.matches.filter((m) => !m.own && m.status !== 'not_relevant').slice(0, 4);
  const { filters, profile } = me;
  const places = filters.towns.length ? filters.towns : REGIONS.filter(([c]) => filters.regions.includes(c)).map(([, name]) => name);

  return (
    <div className="space-y-12">
      {error && <ErrorNote text={error} />}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8">
        {path}
        <section aria-labelledby="next-title" className="on-dark flex flex-col rounded-card bg-primary p-5 text-on-dark-muted md:p-8">
          <p className="type-eyebrow text-secondary-light">{t.next.label}</p>
          <h2 id="next-title" className="type-h2 mt-2 text-white">{step.title}</h2>
          <p className="mt-2 mb-6 break-words">{step.text}</p>
          {step.button && (
            <button type="button" disabled={busy !== null} onClick={step.run} className="btn-blue mt-auto cursor-pointer self-start">{step.button}</button>
          )}
        </section>
      </div>

      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8">
        <section aria-labelledby="latest-title" className="lg:pr-8">
          <h2 id="latest-title" className="type-h3 text-primary">{t.latest.title}</h2>
          {latest.length ? (
            <>
              <Rows jobs={latest} right={(m) => (m.status === 'new' && m.score ? t.jobs.page.score.replace('{score}', String(m.score)) : t.steps[m.status])} onOpen={(m) => showJobs('all', m.id)} />
              <button type="button" onClick={() => showJobs('all')} className="link mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2">
                {t.latest.all}
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </button>
            </>
          ) : (
            <p className="mt-3">{t.jobs.page.empty}</p>
          )}
        </section>

        <div className="space-y-12">
          {deadlines.length > 0 && (
            <section aria-labelledby="deadlines-title">
              <h2 id="deadlines-title" className="type-h3 text-primary">{t.deadlines.title}</h2>
              <p className="type-small mt-1 text-muted">{t.deadlines.text}</p>
              <Rows jobs={deadlines} right={(m) => longDay(locale, m.deadline!)} onOpen={(m) => showJobs('saved', m.id)} />
            </section>
          )}
          <section aria-labelledby="search-box">
            <h2 id="search-box" className="type-h3 text-primary">{t.jobs.page.searchTitle}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {[...profile.ownTitles, ...profile.titles].map((title) => (
                <li key={title} lang="sv" className="rounded-control border border-line bg-white px-3 py-1.5 font-medium break-words text-primary">{title}</li>
              ))}
            </ul>
            <p className="mt-4">{t.jobs.page.place.replace('{places}', places.length ? places.join(', ') : t.jobs.page.allSweden)}</p>
            {me.lastRunDay && <p className="type-small mt-1 text-muted">{t.jobs.page.today.replace('{day}', longDay(locale, me.lastRunDay))}</p>}
            <button type="button" onClick={() => go('search')} className="link mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2">
              {t.next.search.button}
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
