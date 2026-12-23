// Database access for Job matching (supabase/migrations/20261223000000_job_matching.sql). Server only.
import { db } from '@/lib/sali/db';
import type { AppLocale } from '@/i18n/routing';
import type { Scored } from './ai';
import { IDLE_DAYS } from './config';
import { parseFilters, parseProfile } from './validate';
import type { ExplainLang, JobFilters, JobMatch, JobProfile, JobStatus } from './types';

export type JobUser = {
  id: string;
  email: string;
  locale: AppLocale;
  lang: ExplainLang;
  profile: JobProfile;
  filters: JobFilters;
  linkVersion: number;
  linkSentAt: string | null;
  confirmed: boolean;
  active: boolean;
  lastRunDay: string | null;
  lastSuccessAt: string | null;
};

const USER_COLUMNS =
  'id,email,locale,explain_lang,profile,filters,link_version,link_sent_at,confirmed_at,active,last_run_day,last_success_at';

function table(name: 'job_users' | 'job_matches' | 'job_seen') {
  const supabase = db();
  if (!supabase) throw new Error('Supabase is not configured');
  return supabase.from(name);
}

const check = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};

type Row = Record<string, unknown>;

function toUser(row: Row): JobUser {
  return {
    id: String(row.id),
    email: String(row.email),
    locale: row.locale === 'en' ? 'en' : 'sv',
    lang: row.explain_lang as ExplainLang,
    profile: parseProfile(row.profile),
    filters: parseFilters(row.filters),
    linkVersion: Number(row.link_version),
    linkSentAt: (row.link_sent_at as string) ?? null,
    confirmed: row.confirmed_at !== null,
    active: row.active === true,
    lastRunDay: (row.last_run_day as string) ?? null,
    lastSuccessAt: (row.last_success_at as string) ?? null,
  };
}

export async function userByEmail(email: string): Promise<JobUser | null> {
  const { data, error } = await table('job_users').select(USER_COLUMNS).eq('email', email).maybeSingle();
  check('Read user', error);
  return data ? toUser(data) : null;
}

export async function userById(id: string, version: number): Promise<JobUser | null> {
  const { data, error } = await table('job_users').select(USER_COLUMNS).eq('id', id).eq('link_version', version).maybeSingle();
  check('Read user', error);
  return data ? toUser(data) : null;
}

export async function countUsers(): Promise<number> {
  const { count, error } = await table('job_users').select('id', { count: 'exact', head: true });
  check('Count users', error);
  return count ?? 0;
}

type Settings = { locale: AppLocale; lang: ExplainLang; profile: JobProfile; filters: JobFilters };
const toRow = (s: Settings) => ({ locale: s.locale, explain_lang: s.lang, profile: s.profile, filters: s.filters });

/** Null when the email already exists (two sign-ups at the same moment). */
export async function createUser(email: string, s: Settings): Promise<JobUser | null> {
  const { data, error } = await table('job_users').insert({ email, ...toRow(s) }).select(USER_COLUMNS).single();
  if (error?.code === '23505') return null;
  check('Create user', error);
  return toUser(data as Row);
}

export async function saveSettings(id: string, s: Omit<Settings, 'locale'> & { locale?: AppLocale }): Promise<void> {
  const { error } = await table('job_users')
    .update({ explain_lang: s.lang, profile: s.profile, filters: s.filters, ...(s.locale ? { locale: s.locale } : {}) })
    .eq('id', id);
  check('Save settings', error);
}

export async function markLinkSent(id: string): Promise<void> {
  const { error } = await table('job_users').update({ link_sent_at: new Date().toISOString() }).eq('id', id);
  check('Mark link', error);
}

export async function touch(id: string): Promise<void> {
  const { error } = await table('job_users').update({ last_seen_at: new Date().toISOString() }).eq('id', id);
  check('Touch user', error);
}

export async function setActive(id: string, active: boolean): Promise<void> {
  const { error } = await table('job_users').update({ active }).eq('id', id);
  check('Set active', error);
}

export async function deleteUser(id: string): Promise<void> {
  const { error } = await table('job_users').delete().eq('id', id);
  check('Delete user', error);
}

export async function claimRun(id: string, day: string | null): Promise<boolean> {
  const supabase = db();
  if (!supabase) throw new Error('Supabase is not configured');
  const { data, error } = await supabase.rpc('job_claim_run', { p_user_id: id, p_day: day });
  check('Claim run', error);
  return data === true;
}

export async function finishRun(id: string, day: string, startedAt: Date): Promise<void> {
  const { error } = await table('job_users')
    .update({ last_run_day: day, last_success_at: startedAt.toISOString(), run_started_at: null })
    .eq('id', id);
  check('Finish run', error);
}

/** A failed run may be started again at once. */
export async function releaseRun(id: string): Promise<void> {
  const { error } = await table('job_users').update({ run_started_at: null }).eq('id', id);
  check('Release run', error);
}

/** People for the daily run: confirmed, active, not done today, and not away for a long time. */
export async function usersToRun(day: string, limit: number): Promise<JobUser[]> {
  const since = new Date(Date.now() - IDLE_DAYS * 86_400_000).toISOString();
  const { data, error } = await table('job_users')
    .select(USER_COLUMNS)
    .not('confirmed_at', 'is', null)
    .eq('active', true)
    .gte('last_seen_at', since)
    .or(`last_run_day.is.null,last_run_day.neq.${day}`)
    .order('last_run_day', { ascending: true, nullsFirst: true })
    .limit(limit);
  check('Users to run', error);
  return (data ?? []).map((row) => toUser(row));
}

export async function seenAds(userId: string, adIds: string[]): Promise<Set<string>> {
  if (!adIds.length) return new Set();
  const { data, error } = await table('job_seen').select('ad_id').eq('user_id', userId).in('ad_id', adIds);
  check('Read seen ads', error);
  return new Set((data ?? []).map((r) => String(r.ad_id)));
}

export async function addSeen(userId: string, adIds: string[]): Promise<void> {
  if (!adIds.length) return;
  const { error } = await table('job_seen').upsert(
    adIds.map((ad_id) => ({ user_id: userId, ad_id })),
    { onConflict: 'user_id,ad_id', ignoreDuplicates: true },
  );
  check('Save seen ads', error);
}

/** The same job is sometimes published again with a new id, so employer and title are compared too. */
export const jobKey = (headline: string, employer: string) => `${headline}|${employer}`.toLowerCase();

export async function earlierJobs(userId: string): Promise<Set<string>> {
  const { data, error } = await table('job_matches').select('headline,employer').eq('user_id', userId).limit(1000);
  check('Read earlier jobs', error);
  return new Set((data ?? []).map((r) => jobKey(String(r.headline), String(r.employer))));
}

export async function addMatches(userId: string, day: string, matches: Scored[]): Promise<void> {
  if (!matches.length) return;
  const { error } = await table('job_matches').upsert(
    matches.map((m) => ({
      user_id: userId,
      ad_id: m.ad.id,
      day,
      score: m.score,
      headline: m.ad.headline,
      employer: m.ad.employer,
      place: m.ad.municipality || m.ad.city,
      reason: m.reason,
      gap: m.gap,
      swedish: m.swedish,
      workplace: m.workplace,
      deadline: m.ad.deadline,
      url: m.ad.url,
    })),
    { onConflict: 'user_id,ad_id', ignoreDuplicates: true },
  );
  check('Save matches', error);
}

export async function matchesOf(userId: string): Promise<JobMatch[]> {
  const { data, error } = await table('job_matches')
    .select('id,day,score,headline,employer,place,reason,gap,swedish,workplace,deadline,url,status')
    .eq('user_id', userId)
    .order('day', { ascending: false })
    .order('score', { ascending: false })
    .limit(200);
  check('Read matches', error);
  return (data ?? []) as JobMatch[];
}

export async function setStatus(userId: string, matchId: string, status: JobStatus): Promise<boolean> {
  const { data, error } = await table('job_matches').update({ status }).eq('id', matchId).eq('user_id', userId).select('id');
  check('Set status', error);
  return (data ?? []).length === 1;
}
