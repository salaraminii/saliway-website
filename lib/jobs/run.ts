// One run for one person: find new ads, compare them with the profile, save the best. Server only.
import { swedishDay } from '@/lib/sali/db';
import { scoreAds, type Scored } from './ai';
import { jobsBudgetLeft, MAX_ADS_FOR_AI } from './config';
import { findAds } from './platsbanken';
import { addMatches, addSeen, claimExtraRun, claimRun, earlierJobs, finishRun, jobKey, releaseRun, seenAds, type JobUser } from './store';

const FIRST_RUN_DAYS = 14;
const MAX_GAP_DAYS = 7;
const OVERLAP_MINUTES = 12 * 60;

export type RunResult = { state: 'done'; matches: Scored[] } | { state: 'busy' | 'budget' | 'failed' };

/** "Search now" is offered only after the person changed the search, and at most once a day: each run costs money. */
export const canSearchNow = (user: JobUser, day: string): boolean =>
  user.active &&
  user.lastSuccessAt !== null &&
  user.extraRunDay !== day &&
  user.profile.changedAt !== '' &&
  Date.parse(user.profile.changedAt) > Date.parse(user.lastSuccessAt);

/**
 * Minutes to look back: 14 days the first time and after the person changed the search, otherwise since the last good run
 * plus some overlap. Nothing is lost after a failed day, and job_seen stops repeats.
 */
export function lookBack(lastSuccessAt: string | null, now: Date, changedAt = ''): number {
  if (!lastSuccessAt || (changedAt && Date.parse(changedAt) > Date.parse(lastSuccessAt))) return FIRST_RUN_DAYS * 1440;
  const minutes = (now.getTime() - new Date(lastSuccessAt).getTime()) / 60_000 + OVERLAP_MINUTES;
  return Math.min(MAX_GAP_DAYS * 1440, Math.max(OVERLAP_MINUTES, minutes));
}

export async function runFor(user: JobUser, kind: 'first' | 'daily' | 'extra'): Promise<RunResult> {
  const now = new Date();
  const day = swedishDay(now);
  if (!(await jobsBudgetLeft())) return { state: 'budget' };
  const claimed = kind === 'extra' ? await claimExtraRun(user.id, day) : await claimRun(user.id, kind === 'first' ? null : day);
  if (!claimed) return { state: 'busy' };
  try {
    // The person's own titles come first, so they always get their share of the ads.
    const titles = [...user.profile.ownTitles, ...user.profile.titles];
    const found = await findAds(titles, user.filters, lookBack(user.lastSuccessAt, now, user.profile.changedAt), day);
    const [seen, earlier] = await Promise.all([seenAds(user.id, found.map((ad) => ad.id)), earlierJobs(user.id)]);
    const fresh = [];
    for (const ad of found) {
      const key = jobKey(ad.headline, ad.employer);
      if (seen.has(ad.id) || earlier.has(key)) continue;
      earlier.add(key);
      fresh.push(ad);
      if (fresh.length === MAX_ADS_FOR_AI) break;
    }
    const matches = await scoreAds(user.profile, user.filters.licence, user.locale, fresh, user.cvUpdatedAt !== null);
    // Matches first: if saving stops half-way, the ads are compared again instead of being lost.
    await addMatches(user.id, day, matches);
    await addSeen(user.id, fresh.map((ad) => ad.id));
    await finishRun(user.id, day, now);
    return { state: 'done', matches };
  } catch (err) {
    // No personal data in the log: only the reason.
    console.error('[jobs] Run failed:', err instanceof Error ? err.message : err);
    await releaseRun(user.id).catch(() => {});
    return { state: 'failed' };
  }
}
