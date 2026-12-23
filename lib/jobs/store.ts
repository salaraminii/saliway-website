// Database access for Job matching and accounts (supabase/migrations/20261223000000_job_matching.sql and
// 20261224000000_accounts.sql). Server only.
import { db } from '@/lib/sali/db';
import type { AppLocale } from '@/i18n/routing';
import type { Scored } from './ai';
import { IDLE_DAYS } from './config';
import { parseFilters, parseProfile, searchChanged } from './validate';
import {
  APPLIED_STATUSES, JOB_LIMITS, NO_FILTERS, type JobFilters, type JobMatch, type JobProfile, type JobStatus, type MailEvery, type OwnSearch,
} from './types';

export type JobUser = {
  id: string;
  email: string;
  name: string;
  locale: AppLocale;
  profile: JobProfile;
  filters: JobFilters;
  linkVersion: number;
  confirmed: boolean;
  active: boolean;
  lastRunDay: string | null;
  lastSuccessAt: string | null;
  extraRunDay: string | null;
  /** When the CV was read. Null = no CV. The person can still search with own job titles: see hasSearch() in types.ts. */
  cvUpdatedAt: string | null;
  mailEvery: MailEvery;
  lastMailDay: string | null;
};

const USER_COLUMNS =
  'id,email,name,locale,profile,filters,link_version,confirmed_at,active,last_run_day,last_success_at,extra_run_day,cv_updated_at,mail_every,last_mail_day';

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
    name: String(row.name ?? ''),
    locale: row.locale === 'en' ? 'en' : 'sv',
    profile: parseProfile(row.profile),
    filters: parseFilters(row.filters),
    linkVersion: Number(row.link_version),
    confirmed: row.confirmed_at !== null,
    active: row.active === true,
    lastRunDay: (row.last_run_day as string) ?? null,
    lastSuccessAt: (row.last_success_at as string) ?? null,
    extraRunDay: (row.extra_run_day as string) ?? null,
    cvUpdatedAt: (row.cv_updated_at as string) ?? null,
    mailEvery: row.mail_every === 'week' || row.mail_every === 'never' ? row.mail_every : 'day',
    lastMailDay: (row.last_mail_day as string) ?? null,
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

/** When something else than the link is the proof: a session (lib/account/session.ts) or a "stop" link of any version. */
export async function userByIdOnly(id: string): Promise<JobUser | null> {
  const { data, error } = await table('job_users').select(USER_COLUMNS).eq('id', id).maybeSingle();
  check('Read user', error);
  return data ? toUser(data) : null;
}

/** All accounts, also without a CV. */
export async function countAccounts(): Promise<number> {
  const { count, error } = await table('job_users').select('id', { count: 'exact', head: true });
  check('Count accounts', error);
  return count ?? 0;
}

/** People with a search. Only they cost money, so only they take a place in the test. */
export async function countUsers(): Promise<number> {
  const { count, error } = await table('job_users').select('id', { count: 'exact', head: true }).eq('has_search', true);
  check('Count users', error);
  return count ?? 0;
}

type Settings = { locale: AppLocale; profile: JobProfile; filters: JobFilters };
// explain_lang always follows the page language (client decision 2026-12-23: only Swedish and English).
const toRow = (s: Settings) => ({ locale: s.locale, explain_lang: s.locale, profile: s.profile, filters: s.filters });

/** Null when the email already exists (two sign-ups at the same moment). */
export async function createUser(email: string, s: Settings): Promise<JobUser | null> {
  const { data, error } = await table('job_users').insert({ email, ...toRow(s) }).select(USER_COLUMNS).single();
  if (error?.code === '23505') return null;
  check('Create user', error);
  return toUser(data as Row);
}

/** An account without a CV, with or without an own search. The email address is already proved with a code. Null when the account exists. */
export async function createAccount(email: string, name: string, locale: AppLocale, search: OwnSearch | null = null): Promise<JobUser | null> {
  const start = { locale, profile: parseProfile({ ownTitles: search?.titles }), filters: search?.filters ?? NO_FILTERS };
  const { data, error } = await table('job_users')
    .insert({ email, name, ...toRow(start), confirmed_at: new Date().toISOString(), cv_updated_at: null })
    .select(USER_COLUMNS)
    .single();
  if (error?.code === '23505') return null;
  check('Create account', error);
  return toUser(data as Row);
}

/** The person has shown that the email address is theirs: with a code or with the personal link. True only the first time. */
export async function confirmUser(id: string): Promise<boolean> {
  const { data, error } = await table('job_users')
    .update({ confirmed_at: new Date().toISOString() })
    .eq('id', id)
    .is('confirmed_at', null)
    .select('id');
  check('Confirm user', error);
  return (data ?? []).length === 1;
}

export async function saveAccount(id: string, a: { name: string; locale: AppLocale; mailEvery: MailEvery }): Promise<void> {
  const { error } = await table('job_users')
    .update({ name: a.name, locale: a.locale, explain_lang: a.locale, mail_every: a.mailEvery })
    .eq('id', id);
  check('Save account', error);
}

export async function markMailed(id: string, day: string): Promise<void> {
  const { error } = await table('job_users').update({ last_mail_day: day }).eq('id', id);
  check('Mark mail', error);
}

/** The personal links in old emails stop working. */
export async function renewLink(user: JobUser): Promise<void> {
  const { error } = await table('job_users').update({ link_version: user.linkVersion + 1 }).eq('id', user.id);
  check('Renew link', error);
}

/** newCv: true when the profile was just read from a CV, false when an older CV no longer counts. */
export async function saveSettings(id: string, s: Omit<Settings, 'locale'> & { locale?: AppLocale; newCv?: boolean }): Promise<void> {
  const { error } = await table('job_users')
    .update({
      profile: s.profile,
      filters: s.filters,
      ...(s.locale ? { locale: s.locale, explain_lang: s.locale } : {}),
      ...(s.newCv === undefined ? {} : { cv_updated_at: s.newCv ? new Date().toISOString() : null }),
    })
    .eq('id', id);
  check('Save settings', error);
}

/**
 * The search that a person chose in the sign-up without a CV, after the code has proved the address.
 * Somebody who already has an account keeps the CV profile, and gets the new titles and filters.
 * A profile from a sign-up that was never proved is thrown away: it can come from somebody else.
 */
export async function applyOwnSearch(user: JobUser, search: OwnSearch, locale: AppLocale): Promise<void> {
  const profile = parseProfile({ ...(user.confirmed ? user.profile : {}), ownTitles: search.titles });
  const next = { profile, filters: search.filters };
  if (user.confirmed && searchChanged(user, next)) profile.changedAt = new Date().toISOString();
  await saveSettings(user.id, user.confirmed ? next : { ...next, locale, newCv: false });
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

/** "Search now" after a changed search: once per Swedish day. */
export async function claimExtraRun(id: string, day: string): Promise<boolean> {
  const supabase = db();
  if (!supabase) throw new Error('Supabase is not configured');
  const { data, error } = await supabase.rpc('job_claim_extra_run', { p_user_id: id, p_day: day });
  check('Claim extra run', error);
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

/** People for the daily run: with a search, confirmed, active, not done today, and not away for a long time. */
export async function usersToRun(day: string, limit: number): Promise<JobUser[]> {
  const since = new Date(Date.now() - IDLE_DAYS * 86_400_000).toISOString();
  const { data, error } = await table('job_users')
    .select(USER_COLUMNS)
    .not('confirmed_at', 'is', null)
    .eq('has_search', true)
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

const MATCH_COLUMNS = 'id,day,score,headline,employer,place,reason,gap,swedish,workplace,deadline,url,status,note,applied_on,own';

/** Jobs that are still new, for the weekly email. Best first. */
export async function newMatchesSince(userId: string, day: string, limit: number): Promise<JobMatch[]> {
  const { data, error } = await table('job_matches')
    .select(MATCH_COLUMNS)
    .eq('user_id', userId)
    .eq('status', 'new')
    .eq('own', false)
    .gte('day', day)
    .order('score', { ascending: false })
    .limit(limit);
  check('Read new matches', error);
  return (data ?? []) as JobMatch[];
}

export async function matchesOf(userId: string): Promise<JobMatch[]> {
  const { data, error } = await table('job_matches')
    .select(MATCH_COLUMNS)
    .eq('user_id', userId)
    .order('day', { ascending: false })
    .order('score', { ascending: false })
    .limit(500);
  check('Read matches', error);
  return (data ?? []) as JobMatch[];
}

type Tracking = { status: JobStatus; note: string; appliedOn: string | null };

/** The day of the application follows the status: it is set when the person has applied, and empty before that. */
const appliedDay = (t: Tracking, today: string) => (APPLIED_STATUSES.includes(t.status) ? (t.appliedOn ?? today) : null);

export async function trackJob(userId: string, matchId: string, t: Tracking, today: string): Promise<JobMatch | null> {
  const { data, error } = await table('job_matches')
    .update({ status: t.status, note: t.note, applied_on: appliedDay(t, today) })
    .eq('id', matchId)
    .eq('user_id', userId)
    .select(MATCH_COLUMNS)
    .maybeSingle();
  check('Track job', error);
  return (data as JobMatch | null) ?? null;
}

export type OwnJob = Tracking & { headline: string; employer: string; place: string; url: string; deadline: string | null };

/** A job that the person found in another place. Null at the limit. */
export async function addOwnJob(userId: string, job: OwnJob, today: string): Promise<JobMatch | null> {
  const { count, error: countError } = await table('job_matches')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('own', true);
  check('Count own jobs', countError);
  if ((count ?? 0) >= JOB_LIMITS.ownJobs) return null;
  const { data, error } = await table('job_matches')
    .insert({
      user_id: userId,
      ad_id: `own:${crypto.randomUUID()}`,
      day: today,
      score: null,
      own: true,
      headline: job.headline,
      employer: job.employer,
      place: job.place,
      url: job.url,
      deadline: job.deadline,
      status: job.status,
      note: job.note,
      applied_on: appliedDay(job, today),
    })
    .select(MATCH_COLUMNS)
    .single();
  check('Add own job', error);
  return data as JobMatch;
}

export async function removeOwnJob(userId: string, matchId: string): Promise<boolean> {
  const { data, error } = await table('job_matches').delete().eq('id', matchId).eq('user_id', userId).eq('own', true).select('id');
  check('Remove own job', error);
  return (data ?? []).length === 1;
}
