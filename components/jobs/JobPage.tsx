'use client';

// The personal page of Job matching. The code comes from the part of the address after "#",
// which the browser never sends to a server. The page then asks /api/jobs/me with the code in the body.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, LoaderCircle } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { REGIONS, type JobMatch, type JobStatus } from '@/lib/jobs/types';
import ErrorNote from './ErrorNote';
import { errorText, post, type JobsLabels } from './labels';
import ProfileFields, { type Settings } from './ProfileFields';
import SearchTitles from './SearchTitles';

type Me = Settings & { email: string; started: boolean; active: boolean; lastRunDay: string | null; matches: JobMatch[] };
type Filter = 'new' | 'applied' | 'all';

export default function JobPage({ labels, locale }: { labels: JobsLabels; locale: 'sv' | 'en' }) {
  const t = labels.page;
  const code = useRef('');
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'dead' | 'deleted'>('loading');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('new');
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [askDelete, setAskDelete] = useState(false);

  const accept = useCallback((next: Me) => {
    setMe(next);
    setSettings({ profile: next.profile, filters: next.filters });
    setDirty(false);
    setState('ready');
  }, []);

  useEffect(() => {
    let stop = false;
    const load = async () => {
      code.current = new URLSearchParams(window.location.hash.slice(1)).get('k') ?? '';
      const answer = await post('/api/jobs/me', { k: code.current, action: 'load' });
      if (stop) return;
      if (!answer.me) {
        setError(errorText(labels, answer.error));
        setState('dead');
        return;
      }
      accept(answer.me as Me);
      if ((answer.me as Me).started) return;
      // First visit: the search starts by itself, so the person has nothing more to do.
      setBusy('start');
      const first = await post('/api/jobs/me', { k: code.current, action: 'start' });
      if (stop) return;
      setBusy(null);
      if (first.me) accept(first.me as Me);
      else setError(errorText(labels, first.error));
    };
    void load();
    return () => {
      stop = true;
    };
  }, [accept, labels]);

  async function act(action: string, extra: object = {}): Promise<boolean> {
    if (busy) return false;
    setBusy(action);
    setError(null);
    setSaved(false);
    const answer = await post('/api/jobs/me', { k: code.current, action, ...extra });
    setBusy(null);
    if (answer.error) {
      setError(errorText(labels, answer.error));
      return false;
    }
    if (answer.deleted) setState('deleted');
    else if (answer.me) accept(answer.me as Me);
    return true;
  }

  async function mark(match: JobMatch, status: JobStatus) {
    const put = (s: JobStatus) =>
      setMe((m) => m && { ...m, matches: m.matches.map((x) => (x.id === match.id ? { ...x, status: s } : x)) });
    put(status);
    if (!(await act('status', { id: match.id, status }))) put(match.status);
  }

  const change = (next: Settings) => {
    setSettings(next);
    setSaved(false);
    setDirty(true);
  };

  const day = (d: string) =>
    new Date(`${d}T12:00:00Z`).toLocaleDateString(locale === 'sv' ? 'sv-SE' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const spinner = (name: string) => busy === name && <LoaderCircle size={18} className="animate-spin" aria-hidden />;

  if (state === 'loading') return <p role="status">{t.loading}</p>;
  if (state === 'deleted') return <p role="status" className="card">{t.deleted}</p>;
  if (state === 'dead' || !me || !settings) {
    return (
      <div className="card">
        <ErrorNote text={error} />
        <p className="mt-4"><Link href="/jobs" className="link">{labels.errors.newPage}</Link></p>
      </div>
    );
  }

  const places = settings.filters.towns.length
    ? settings.filters.towns
    : REGIONS.filter(([c]) => settings.filters.regions.includes(c)).map(([, name]) => name);
  const shown = me.matches.filter((m) => filter === 'all' || m.status === filter);

  return (
    <div className="space-y-8">
      <p className="break-words text-muted">{me.email}</p>

      {!me.started ? (
        <div className="card card-highlight">
          <h2 className="type-h3 flex items-center gap-3 text-primary">
            {spinner('start')}
            {t.startTitle}
          </h2>
          <p role="status" className="mt-2">{busy === 'start' ? t.startText : ''}</p>
          <ErrorNote text={error} />
          {busy !== 'start' && (
            <button type="button" disabled={busy !== null} onClick={() => act('start')} className="btn-primary mt-5">
              {t.retry}
            </button>
          )}
        </div>
      ) : (
        <>
          <div>
            {me.lastRunDay && <p className="font-medium text-primary">{t.today.replace('{day}', day(me.lastRunDay))}</p>}
            <p className="mt-1">{me.active ? t.tomorrow : t.paused}</p>
          </div>
          <ErrorNote text={error} />

          <section aria-labelledby="search-title" className="card-soft p-6 md:p-8">
            <h2 id="search-title" className="type-h3 text-primary">{t.searchTitle}</h2>
            <SearchTitles
              labels={labels}
              profile={settings.profile}
              place={t.place.replace('{places}', places.length ? places.join(', ') : t.allSweden)}
              onChange={(profile) => change({ ...settings, profile })}
            />
            <details className="mt-6 border-t border-line pt-3">
              <summary className="link min-h-11 cursor-pointer content-center">{t.settings}</summary>
              <div className="mt-4">
                <ProfileFields labels={labels} value={settings} onChange={change} />
              </div>
            </details>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
              <button
                type="button"
                disabled={busy !== null}
                onClick={async () => {
                  if (!settings.profile.titles.length && !settings.profile.ownTitles.length) return setError(labels.errors.titles);
                  if (await act('save', settings)) setSaved(true);
                }}
                className="btn-primary"
              >
                {spinner('save')}
                {busy === 'save' ? t.saving : t.save}
              </button>
              <p role="status" className={saved ? 'font-medium text-success' : 'text-muted'}>{saved ? t.saved : dirty ? t.unsaved : ''}</p>
            </div>
          </section>

          {me.matches.length === 0 ? (
            <p className="card">{t.empty}</p>
          ) : (
            <section>
              <div role="group" aria-label={t.filterLabel} className="mb-5 flex flex-wrap gap-2">
                {(['new', 'applied', 'all'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={filter === f}
                    onClick={() => setFilter(f)}
                    className={`min-h-11 rounded-control border px-4 font-medium ${filter === f ? 'border-secondary bg-secondary text-white' : 'border-line bg-white text-primary'}`}
                  >
                    {t.filters[f]} ({me.matches.filter((m) => f === 'all' || m.status === f).length})
                  </button>
                ))}
              </div>
              {shown.length === 0 && <p>{t.nothingHere}</p>}
              <ul className="space-y-4">
                {shown.map((m) => {
                  const facts = [m.place, t.workplace[m.workplace], t.swedish[m.swedish]].filter(Boolean);
                  return (
                    <li key={m.id} className="card">
                      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                        <h2 lang="sv" className="type-h3 min-w-0 flex-1 basis-60 text-primary">{m.headline}</h2>
                        <span className="tint-sky type-small rounded-control px-3 py-1 font-medium text-primary">{t.score.replace('{score}', String(m.score))}</span>
                      </div>
                      <p className="mt-1 font-medium">{m.employer}</p>
                      <p className="type-small mt-1 text-muted">{facts.join(' · ')}</p>
                      {m.reason && (
                        <div className="mt-4">
                          <h3 className="type-small font-medium text-primary">{t.why}</h3>
                          <p>{m.reason}</p>
                        </div>
                      )}
                      {m.gap && (
                        <div className="mt-3">
                          <h3 className="type-small font-medium text-primary">{t.gap}</h3>
                          <p>{m.gap}</p>
                        </div>
                      )}
                      {m.deadline && <p className="mt-4 font-medium">{t.deadline.replace('{day}', day(m.deadline))}</p>}
                      <div className="mt-4 flex flex-wrap gap-3">
                        <a href={m.url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                          {t.open}
                          <span className="sr-only"> {labels.form.newTab}</span>
                          <ExternalLink size={18} strokeWidth={2} aria-hidden />
                        </a>
                        {m.status === 'new' ? (
                          <>
                            <button type="button" disabled={busy !== null} onClick={() => mark(m, 'applied')} className="btn-light">{t.applied}</button>
                            <button type="button" disabled={busy !== null} onClick={() => mark(m, 'not_relevant')} className="btn-light">{t.notRelevant}</button>
                          </>
                        ) : (
                          <button type="button" disabled={busy !== null} onClick={() => mark(m, 'new')} className="btn-light">
                            {m.status === 'applied' ? t.applied : t.notRelevant} – {t.undo}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="type-small mt-4 text-muted">{t.ai}</p>
            </section>
          )}
        </>
      )}

      <div className="flex flex-wrap gap-3">
        {me.started && (
          <button type="button" disabled={busy !== null} onClick={() => act(me.active ? 'pause' : 'resume')} className="btn-light">
            {me.active ? t.pause : t.resume}
          </button>
        )}
        <button type="button" disabled={busy !== null} onClick={() => setAskDelete(true)} className="btn-light">{t.delete}</button>
      </div>
      {askDelete && (
        <div role="alert" className="card card-highlight border-l-error">
          <p>{t.deleteAsk}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" disabled={busy !== null} onClick={() => act('delete')} className="btn-secondary">{t.deleteYes}</button>
            <button type="button" onClick={() => setAskDelete(false)} className="btn-light">{t.cancel}</button>
          </div>
        </div>
      )}
      <p className="type-small text-muted">{t.keep}</p>
    </div>
  );
}
