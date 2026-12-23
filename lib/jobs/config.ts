// Settings and guards for Job matching. Server only.
import { countIpUse, hashIp } from '@/lib/sali/guards';
import { db } from '@/lib/sali/db';

/** Best ads per person and day. A maximum, not a target: fewer good ads means fewer results. */
export const MAX_MATCHES = 5;
/** Lowest score (1-10) that is shown. */
export const MIN_SCORE = 7;
/** Ads per person and run that go to the AI. Together they stay far below the 100K-token price step of Haiku 5.5. */
export const MAX_ADS_FOR_AI = 40;
/** The daily run skips people who have not opened their page for this long. */
export const IDLE_DAYS = 45;
/** Own AI budget, apart from Sali's 10 USD. */
export const JOBS_BUDGET_MICRO_USD = 5_000_000; // 5 USD a month

/** Test phase: a small group. Change it with JOBS_MAX_USERS. */
export const maxUsers = () => Number(process.env.JOBS_MAX_USERS) || 20;

/** The service is closed in production until JOBS_ENABLED=1. It is open in local development and previews. */
export const jobsEnabled = () => process.env.JOBS_ENABLED === '1' || process.env.VERCEL_ENV !== 'production';

/** Same table as Sali's budget (chat_spend), with its own key, so Sali's numbers in the Morning report stay correct. */
const spendKey = () => `jobs:${new Date().toISOString().slice(0, 7)}`;
let memSpend = 0;

export async function jobsBudgetLeft(): Promise<boolean> {
  const supabase = db();
  if (!supabase) return memSpend < JOBS_BUDGET_MICRO_USD;
  const { data, error } = await supabase.from('chat_spend').select('micro_usd').eq('month', spendKey()).maybeSingle();
  if (error) {
    console.error('[jobs] Budget check failed:', error.message);
    return false;
  }
  return Number(data?.micro_usd ?? 0) < JOBS_BUDGET_MICRO_USD;
}

export async function addJobsSpend(microUsd: number): Promise<void> {
  const supabase = db();
  if (!supabase) {
    memSpend += microUsd;
    return;
  }
  const { error } = await supabase.rpc('chat_add_spend', { p_month: spendKey(), p_micro_usd: microUsd });
  if (error) console.error('[jobs] Could not add spend:', error.message);
}

/** Only this website may call the routes. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

/** Counts one use for this IP today. False at the limit, and also when the counter can't be reached (each use costs money). */
export async function takeJobsSlot(request: Request, kind: string, limit: number): Promise<boolean> {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
  return (await countIpUse(hashIp(`${kind}:${ip}`), limit)) === 'ok';
}

/** The same for something else than an IP address, for example a person or an email address. Only a hash is stored. */
export const takeDailySlot = async (key: string, limit: number): Promise<boolean> => (await countIpUse(hashIp(key), limit)) === 'ok';

export const json = (body: object, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
