// Sali's guards: messages per IP (website) or Telegram account per day, and the monthly AI budget. Server only.
// Stores numbers only (supabase/migrations/20261210000000_sali_guards.sql). Without Supabase
// (local development) the counts live in memory.
import { createHash } from 'node:crypto';
import { db } from './db';

export const MAX_USER_MESSAGES = 20; // per Conversation
export const MAX_MESSAGES_PER_IP_PER_DAY = 60;
export const MONTHLY_BUDGET_MICRO_USD = 10_000_000; // 10 USD

// Claude Haiku 5.5 price per token in micro-dollars (= USD per million tokens), prompts up to 100K tokens.
const PRICE = { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 };

export type Usage = {
  input_tokens: number;
  output_tokens: number;
  cache_read_input_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
};

export function costMicroUsd(u: Usage): number {
  return Math.ceil(
    u.input_tokens * PRICE.input +
      u.output_tokens * PRICE.output +
      (u.cache_read_input_tokens ?? 0) * PRICE.cacheRead +
      (u.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite,
  );
}

const today = () => new Date().toISOString().slice(0, 10);
const thisMonth = () => new Date().toISOString().slice(0, 7);

/**
 * The plain IP (or Telegram account id, prefixed "tg:") never leaves this function.
 * The day is part of the hash, so codes can't be linked across days.
 */
export function hashIp(ip: string): string {
  const salt = process.env.CHAT_IP_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || 'local-dev';
  return createHash('sha256').update(`${salt}|${today()}|${ip}`).digest('hex');
}

// In-memory fallback for local development only.
const memIp = new Map<string, number>();
const memSpend = new Map<string, number>();

/** Counts one message for this IP. False when today's limit is reached. */
export async function takeIpSlot(ipHash: string): Promise<boolean> {
  const supabase = db();
  if (!supabase) {
    const key = `${today()}|${ipHash}`;
    const n = memIp.get(key) ?? 0;
    if (n >= MAX_MESSAGES_PER_IP_PER_DAY) return false;
    memIp.set(key, n + 1);
    return true;
  }
  const { data, error } = await supabase.rpc('chat_take_ip_slot', {
    p_ip_hash: ipHash,
    p_limit: MAX_MESSAGES_PER_IP_PER_DAY,
  });
  if (error) {
    // Fail closed: without the counter, nothing stops abuse.
    console.error('[sali] IP counter failed:', error.message);
    return false;
  }
  return data === true;
}

/** True while this month's AI cost is under the budget. */
export async function budgetLeft(): Promise<boolean> {
  const supabase = db();
  if (!supabase) return (memSpend.get(thisMonth()) ?? 0) < MONTHLY_BUDGET_MICRO_USD;
  const { data, error } = await supabase.from('chat_spend').select('micro_usd').eq('month', thisMonth()).maybeSingle();
  if (error) {
    console.error('[sali] Budget check failed:', error.message);
    return false;
  }
  return (data?.micro_usd ?? 0) < MONTHLY_BUDGET_MICRO_USD;
}

export async function addSpend(microUsd: number): Promise<void> {
  const supabase = db();
  if (!supabase) {
    memSpend.set(thisMonth(), (memSpend.get(thisMonth()) ?? 0) + microUsd);
    return;
  }
  const { error } = await supabase.rpc('chat_add_spend', { p_month: thisMonth(), p_micro_usd: microUsd });
  if (error) console.error('[sali] Could not add spend:', error.message);
}

/** AI cost of one month (YYYY-MM, UTC) in micro-dollars. Null when it can't be read. */
export async function spendOf(month: string): Promise<number | null> {
  const supabase = db();
  if (!supabase) return memSpend.get(month) ?? 0;
  const { data, error } = await supabase.from('chat_spend').select('micro_usd').eq('month', month).maybeSingle();
  if (error) {
    console.error('[sali] Spend read failed:', error.message);
    return null;
  }
  return Number(data?.micro_usd ?? 0);
}
