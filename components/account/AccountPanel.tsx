'use client';

// The account of a signed-in person. One request loads everything; each change is sent at once and the server's answer
// is what the page shows. The open part is in the address (#jobs), so "back" and a reload keep it.
import { useCallback, useEffect, useRef, useState } from 'react';
import { BriefcaseBusiness, House, LoaderCircle, LogOut, Search, Settings2, UserRound } from 'lucide-react';
import ErrorNote from '@/components/jobs/ErrorNote';
import { post } from '@/components/jobs/labels';
import type { Settings } from '@/components/jobs/ProfileFields';
import { Link, useRouter } from '@/i18n/navigation';
import type { JobMatch } from '@/lib/jobs/types';
import JobsTab from './JobsTab';
import { panelError, type PanelLabels } from './labels';
import Overview from './Overview';
import ProfileTab from './ProfileTab';
import SearchTab from './SearchTab';
import SettingsTab from './SettingsTab';
import { TABS, type Act, type JobFilter, type Me, type Tab, type Track } from './types';
import { accountChanged } from './useSignedIn';

const ICONS = { overview: House, jobs: BriefcaseBusiness, search: Search, profile: UserRound, settings: Settings2 };

const tabFromAddress = (): Tab => TABS.find((x) => `#${x}` === window.location.hash) ?? 'overview';

export default function AccountPanel({ labels: t, locale }: { labels: PanelLabels; locale: 'sv' | 'en' }) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed' | 'deleted'>('loading');
  const [tab, setTab] = useState<Tab>('overview');
  const [filter, setFilter] = useState<JobFilter>('new');
  const [target, setTarget] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The search and the profile are changed first and saved together.
  const [draft, setDraft] = useState<Settings | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  // A new number starts the draft fields again with the saved values.
  const [version, setVersion] = useState(0);
  const bar = useRef<HTMLElement>(null);

  const accept = useCallback((next: Me, keepDraft = false) => {
    setMe(next);
    setState('ready');
    if (keepDraft) return;
    setDraft({ profile: next.profile, filters: next.filters });
    setDirty(false);
    setVersion((v) => v + 1);
  }, []);

  const leave = useCallback(() => {
    accountChanged();
    router.replace('/account/sign-in');
  }, [router]);

  const load = useCallback(async () => {
    const answer = await post('/api/jobs/me', { action: 'load' });
    if (answer.error === 'signed-out') return leave();
    if (!answer.me) {
      setError(panelError(t, answer.error));
      return setState((s) => (s === 'ready' ? s : 'failed'));
    }
    const loaded = answer.me as Me;
    accept(loaded);
    // The hint cookie may be gone while the session is still open.
    accountChanged();
    if (!loaded.cvUpdatedAt || loaded.started || !loaded.active) return;
    // The first search starts by itself, so the person has nothing more to do.
    setBusy('start');
    const first = await post('/api/jobs/me', { action: 'start' });
    setBusy(null);
    if (first.me) accept(first.me as Me);
    else setError(panelError(t, first.error));
  }, [accept, leave, t]);

  const loading = useRef(false);
  useEffect(() => {
    const onBack = () => setTab(tabFromAddress());
    onBack();
    window.addEventListener('popstate', onBack);
    // React runs effects twice in development: one request is enough.
    if (!loading.current) {
      loading.current = true;
      void load();
    }
    return () => window.removeEventListener('popstate', onBack);
  }, [load]);

  // On a phone the parts do not all fit on one line: the open one moves into view.
  useEffect(() => {
    const row = bar.current?.querySelector('ul');
    const button = row?.querySelector<HTMLElement>('[aria-current]');
    if (row && button) row.scrollTo({ left: button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2 });
  }, [tab, state]);

  // The browser asks before it closes a page with changes that are not saved.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const act: Act = async (action, extra = {}) => {
    if (busy) return null;
    setBusy(action);
    setError(null);
    setSaved(false);
    const answer = await post('/api/jobs/me', { action, ...extra });
    setBusy(null);
    if (answer.error === 'signed-out') {
      leave();
      return null;
    }
    if (answer.error) {
      setError(panelError(t, answer.error));
      return null;
    }
    if (answer.deleted) {
      accountChanged();
      setState('deleted');
    } else if (action === 'sign-out-all') leave();
    // For example "pause" while the search has changes that are not saved: the changes stay.
    else if (answer.me) accept(answer.me as Me, dirty && action !== 'save');
    else if (action === 'add-job') setMe((m) => m && { ...m, matches: [answer.match as JobMatch, ...m.matches] });
    else if (action === 'remove-job') setMe((m) => m && { ...m, matches: m.matches.filter((x) => x.id !== (extra as { id: string }).id) });
    return answer;
  };

  const track: Track = async (job, change) => {
    const next = { ...job, ...change };
    const put = (value: JobMatch) => setMe((m) => m && { ...m, matches: m.matches.map((x) => (x.id === job.id ? value : x)) });
    const answer = await act('track', { id: job.id, status: next.status, note: next.note, appliedOn: next.applied_on });
    if (answer) put(answer.match as JobMatch);
    return answer !== null;
  };

  const go = (next: Tab) => {
    if (next !== tab) window.history.pushState(null, '', next === 'overview' ? window.location.pathname : `#${next}`);
    setTab(next);
    setError(null);
    setTarget(null);
    // A new part starts at its top, also when the person had scrolled down.
    if (bar.current && bar.current.getBoundingClientRect().top < 80) window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const showJobs = (f: JobFilter, job?: string) => {
    setFilter(f);
    go('jobs');
    setTarget(job ?? null);
  };

  const signOut = async () => {
    setBusy('sign-out');
    const answer = await post('/api/account', { action: 'sign-out' });
    setBusy(null);
    if (answer.ok) leave();
    else setError(panelError(t, answer.error));
  };

  if (state !== 'ready' || !me || !draft) {
    return (
      <section className="bg-white">
        <div className="mx-auto min-h-[60svh] max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h1 className="type-section text-primary">{t.title}</h1>
          <div className="mt-6">
            {state === 'loading' && (
              <p role="status" className="flex items-center gap-3">
                <LoaderCircle size={20} className="animate-spin text-secondary" aria-hidden />
                {t.loading}
              </p>
            )}
            {state === 'failed' && (
              <>
                <ErrorNote text={error} />
                <button type="button" onClick={() => void load()} className="btn-primary mt-5 cursor-pointer">{t.jobs.page.retry}</button>
              </>
            )}
            {state === 'deleted' && (
              <>
                <p role="status">{t.jobs.page.deleted}</p>
                <Link href="/" className="link mt-4 inline-flex min-h-11 items-center">Saliway</Link>
              </>
            )}
          </div>
        </div>
      </section>
    );
  }

  const change = (next: Settings) => {
    setDraft(next);
    setDirty(true);
    setSaved(false);
  };
  const save = async () => {
    if (!draft.profile.titles.length && !draft.profile.ownTitles.length) return setError(t.jobs.errors.titles);
    if (await act('save', draft)) setSaved(true);
  };
  const status = !me.cvUpdatedAt ? t.state.noCv : me.active ? t.state[me.mailEvery] : t.state.paused;
  // Without a CV there is nothing to search with and no profile yet.
  const tabs = TABS.filter((x) => me.cvUpdatedAt || (x !== 'search' && x !== 'profile'));
  const open = tabs.includes(tab) ? tab : 'overview';

  return (
    <>
      <div className="bg-white">
        <div className="mx-auto flex max-w-site flex-wrap items-start justify-between gap-x-8 gap-y-2 px-5 pt-10 pb-6 lg:px-8 lg:pt-14 lg:pb-8">
          <div className="min-w-0">
            <h1 className="type-section break-words text-primary">{me.name ? t.hello.replace('{name}', () => me.name) : t.helloPlain}</h1>
            <p className="mt-3">{status}</p>
          </div>
          <button type="button" disabled={busy !== null} onClick={() => void signOut()} className="link inline-flex min-h-11 cursor-pointer items-center gap-2">
            <LogOut size={18} strokeWidth={2} aria-hidden />
            {t.signOut}
          </button>
        </div>
      </div>

      <nav ref={bar} aria-label={t.tabsLabel} className="sticky top-[77px] z-20 border-b border-line bg-white">
        <ul className="relative mx-auto flex max-w-site gap-1 overflow-x-auto px-3 lg:gap-3 lg:px-5">
          {tabs.map((x) => {
            const Icon = ICONS[x];
            return (
              <li key={x} className="shrink-0">
                <button
                  type="button"
                  aria-current={open === x ? 'page' : undefined}
                  onClick={() => go(x)}
                  className={`flex min-h-13 cursor-pointer items-center gap-2 border-b-[3px] px-3 pt-[3px] font-medium whitespace-nowrap -outline-offset-3! transition-colors ${open === x ? 'border-secondary text-secondary' : 'border-transparent text-ink hover:text-secondary'}`}
                >
                  <Icon size={18} strokeWidth={2} aria-hidden />
                  {t.tabs[x]}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="bg-bg">
        <div className="mx-auto min-h-[60svh] max-w-site px-5 pt-8 pb-24 lg:px-8 lg:pt-12">
          {open === 'overview' && <Overview t={t} locale={locale} me={me} busy={busy} error={error} act={act} go={go} showJobs={showJobs} reload={load} />}
          {open === 'jobs' && (
            <JobsTab t={t} locale={locale} me={me} busy={busy} error={error} act={act} track={track} filter={filter} setFilter={setFilter} target={target} />
          )}
          {open === 'search' && (
            <SearchTab key={version} t={t} me={me} value={draft} onChange={change} dirty={dirty} busy={busy} act={act} onFound={() => showJobs('new')} />
          )}
          {open === 'profile' && <ProfileTab version={version} t={t} locale={locale} me={me} value={draft} onChange={change} reload={load} />}
          {open === 'settings' && <SettingsTab t={t} me={me} busy={busy} error={error} act={act} />}

          {(open === 'search' || open === 'profile') && (
            <div className="mt-8 max-w-[860px]">
              <ErrorNote text={error} />
              <p role="status" className="font-medium text-success">{saved && !dirty ? t.jobs.page.saved : ''}</p>
            </div>
          )}
          {dirty && (
            <div className="sticky bottom-4 z-10 mt-8 mr-16 flex max-w-[860px] flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-card border border-line bg-white p-4 shadow-lg">
              <p role="status" className="font-medium text-primary">{t.jobs.page.unsaved}</p>
              <div className="flex gap-3">
                <button type="button" disabled={busy !== null} onClick={() => accept(me)} className="btn-light cursor-pointer">{t.discard}</button>
                <button type="button" disabled={busy !== null} onClick={() => void save()} className="btn-primary cursor-pointer">
                  {busy === 'save' && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
                  {busy === 'save' ? t.jobs.page.saving : t.jobs.page.save}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
