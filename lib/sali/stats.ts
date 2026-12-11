// Daily numbers for the Morning report (GLOSSARY.md). Numbers only: no text, no IP, no Telegram id.
// Table chat_daily_stats (supabase/migrations/20261211000000_telegram_and_report.sql), one row per Swedish day and channel.
import { db, swedishDay } from './db';

export type Channel = 'web' | 'telegram';
export type StatField = 'conversations' | 'messages' | 'bookings' | 'limit_hits';
export type DayStats = Record<StatField, number>;

const EMPTY: DayStats = { conversations: 0, messages: 0, bookings: 0, limit_hits: 0 };
const mem = new Map<string, DayStats>(); // local development only

/** Adds to today's counters. Never throws: statistics must not break a chat answer. */
export async function count(channel: Channel, add: Partial<DayStats>): Promise<void> {
  const day = swedishDay();
  const supabase = db();
  if (!supabase) {
    const key = `${day}|${channel}`;
    const cur = { ...(mem.get(key) ?? EMPTY) };
    for (const [k, v] of Object.entries(add)) cur[k as StatField] += v ?? 0;
    mem.set(key, cur);
    return;
  }
  const { error } = await supabase.rpc('chat_count', {
    p_day: day,
    p_channel: channel,
    p_conversations: add.conversations ?? 0,
    p_messages: add.messages ?? 0,
    p_bookings: add.bookings ?? 0,
    p_limit_hits: add.limit_hits ?? 0,
  });
  if (error) console.error('[sali] Could not count statistics:', error.message);
}

/** One day's numbers per channel. Null when they can't be read. */
export async function statsOf(day: string): Promise<Record<Channel, DayStats> | null> {
  const out: Record<Channel, DayStats> = { web: { ...EMPTY }, telegram: { ...EMPTY } };
  const supabase = db();
  if (!supabase) {
    for (const ch of ['web', 'telegram'] as const) out[ch] = { ...(mem.get(`${day}|${ch}`) ?? EMPTY) };
    return out;
  }
  const { data, error } = await supabase
    .from('chat_daily_stats')
    .select('channel, conversations, messages, bookings, limit_hits')
    .eq('day', day);
  if (error) {
    console.error('[sali] Statistics read failed:', error.message);
    return null;
  }
  for (const row of data ?? []) {
    const ch = row.channel as Channel;
    if (ch in out) out[ch] = { conversations: row.conversations, messages: row.messages, bookings: row.bookings, limit_hits: row.limit_hits };
  }
  return out;
}
