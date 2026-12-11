// The server's Supabase client for Sali's tables (guards, statistics, Telegram conversations). Server only.
// Null without Supabase (local development); callers then fall back to memory.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null | undefined;

export function db(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  return client;
}

/** Today's date in Sweden (YYYY-MM-DD). The Morning report counts Swedish days. */
export function swedishDay(date = new Date()): string {
  return date.toLocaleDateString('sv-SE', { timeZone: 'Europe/Stockholm' });
}
