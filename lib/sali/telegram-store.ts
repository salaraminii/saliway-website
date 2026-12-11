// A Telegram Conversation, kept on the server because Telegram gives the bot no history (GLOSSARY.md).
// Table telegram_conversations (supabase/migrations/20261211000000_telegram_and_report.sql):
// deleted one day after the last message (privacy text). Without Supabase it lives in memory (local tests).
import type { ChatTurn } from './engine';
import { db } from './db';

export const KEEP_MS = 24 * 60 * 60 * 1000;

export type TelegramConversation = { messages: ChatTurn[]; bookingShown: boolean };

const EMPTY: TelegramConversation = { messages: [], bookingShown: false };
const mem = new Map<number, TelegramConversation & { lastUpdate: number; updatedAt: number }>();

/**
 * Telegram may deliver the same update twice. Returns true only the first time,
 * so every visitor message gets exactly one answer.
 */
export async function claimUpdate(chatId: number, updateId: number): Promise<boolean> {
  const supabase = db();
  if (!supabase) {
    const row = mem.get(chatId);
    if (row && row.lastUpdate >= updateId) return false;
    mem.set(chatId, { ...(row ?? { ...EMPTY, updatedAt: Date.now() }), lastUpdate: updateId });
    return true;
  }
  const { data, error } = await supabase.rpc('telegram_claim_update', { p_chat_id: chatId, p_update_id: updateId });
  if (error) {
    console.error('[telegram] Claim failed:', error.message);
    return false;
  }
  return data === true;
}

export async function loadConversation(chatId: number): Promise<TelegramConversation> {
  const supabase = db();
  if (!supabase) {
    const row = mem.get(chatId);
    if (!row || Date.now() - row.updatedAt > KEEP_MS) return { messages: [], bookingShown: false };
    return { messages: [...row.messages], bookingShown: row.bookingShown };
  }
  const { data, error } = await supabase
    .from('telegram_conversations')
    .select('messages, booking_shown, updated_at')
    .eq('chat_id', chatId)
    .maybeSingle();
  if (error) {
    console.error('[telegram] Load failed:', error.message);
    return { messages: [], bookingShown: false };
  }
  // Older than one day = a new Conversation, even before the nightly clean-up has run.
  if (!data || Date.now() - new Date(data.updated_at).getTime() > KEEP_MS) return { messages: [], bookingShown: false };
  const messages = Array.isArray(data.messages) ? (data.messages as ChatTurn[]) : [];
  return { messages, bookingShown: data.booking_shown === true };
}

export async function saveConversation(chatId: number, conv: TelegramConversation): Promise<void> {
  const supabase = db();
  if (!supabase) {
    const row = mem.get(chatId);
    mem.set(chatId, { ...conv, lastUpdate: row?.lastUpdate ?? 0, updatedAt: Date.now() });
    return;
  }
  const { error } = await supabase
    .from('telegram_conversations')
    .update({ messages: conv.messages, booking_shown: conv.bookingShown, updated_at: new Date().toISOString() })
    .eq('chat_id', chatId);
  if (error) console.error('[telegram] Save failed:', error.message);
}
