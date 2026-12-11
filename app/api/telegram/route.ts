// Sali in Telegram (GLOSSARY.md: Telegram channel). Telegram calls this webhook for every new message to @Saliway_bot.
// The webhook answers at once; Sali's answer is sent afterwards with the Bot API, so Telegram never waits or retries.
// The Conversation is kept for one day (lib/sali/telegram-store.ts); everything else is numbers only.
import { timingSafeEqual } from 'node:crypto';
import { after } from 'next/server';
import sv from '@/messages/sv.json';
import en from '@/messages/en.json';
import { routing, type AppLocale } from '@/i18n/routing';
import { getSiteUrl } from '@/lib/site';
import { askSali, MAX_ASSISTANT_CHARS, MAX_USER_CHARS } from '@/lib/sali/engine';
import { MAX_USER_MESSAGES, budgetLeft, hashIp, takeIpSlot } from '@/lib/sali/guards';
import { count } from '@/lib/sali/stats';
import { claimUpdate, loadConversation, saveConversation } from '@/lib/sali/telegram-store';
import { escapeHtml, sendMessage, sendTyping } from '@/lib/telegram';

export const runtime = 'nodejs';
export const maxDuration = 60;

type TgMessage = {
  message_id: number;
  chat: { id: number; type: string };
  from?: { id: number; is_bot?: boolean; language_code?: string };
  text?: string;
};
type TgUpdate = { update_id: number; message?: TgMessage };

const TEXTS = { sv, en } as const;

/** Only Telegram knows the secret (set with setWebhook's secret_token). */
function fromTelegram(request: Request): boolean {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  const got = request.headers.get('x-telegram-bot-api-secret-token');
  if (!expected || !got) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(got);
  return a.length === b.length && timingSafeEqual(a, b);
}

const pageUrl = (locale: AppLocale, page: '/contact' | '/privacy') =>
  new URL(`/${locale}${routing.pathnames[page][locale]}`, getSiteUrl());

/** The booking form, with the Summary for Saliway prefilled when there is one (components/ContactForm.tsx). */
function bookingUrl(locale: AppLocale, summary: string): string {
  const url = pageUrl(locale, '/contact');
  if (summary) url.searchParams.set('s', summary);
  return url.toString();
}

export async function POST(request: Request): Promise<Response> {
  if (!fromTelegram(request)) return new Response('Forbidden', { status: 403 });
  let update: TgUpdate | null = null;
  try {
    update = (await request.json()) as TgUpdate;
  } catch {
    update = null;
  }
  const msg = update?.message;
  // Private chats with people only: groups and other bots are ignored.
  if (update && typeof update.update_id === 'number' && msg && msg.chat?.type === 'private' && msg.from && !msg.from.is_bot) {
    const u = update;
    after(() => handle(u.update_id, msg));
  }
  return new Response('ok');
}

async function handle(updateId: number, msg: TgMessage): Promise<void> {
  const chatId = msg.chat.id;
  if (!(await claimUpdate(chatId, updateId))) return;

  // The visitor's Telegram app language decides the first texts; Sali then follows the language they write in.
  const locale: AppLocale = msg.from?.language_code?.toLowerCase().startsWith('sv') ? 'sv' : 'en';
  const t = TEXTS[locale];
  const book = (summary = '') => [{ text: t.common.ctaPrimary, url: bookingUrl(locale, summary) }];

  const text = msg.text?.trim();
  if (!text) {
    await sendMessage(chatId, t.telegram.onlyText);
    return;
  }

  // /start (and any other command) starts a new Conversation with the welcome.
  if (text.startsWith('/')) {
    await saveConversation(chatId, { messages: [], bookingShown: false });
    const privacy = t.chat.privacyHint.replace(
      /^(.*)<link>(.*)<\/link>(.*)$/,
      (_m, a: string, b: string, c: string) =>
        `${escapeHtml(a)}<a href="${pageUrl(locale, '/privacy').toString()}">${escapeHtml(b)}</a>${escapeHtml(c)}`,
    );
    await sendMessage(chatId, `${escapeHtml(t.chat.welcome)}\n\n${privacy}`, { html: true, quickReplies: t.chat.quick });
    return;
  }

  const conv = await loadConversation(chatId);
  const userTurns = conv.messages.filter((m) => m.role === 'user').length + 1;
  if (userTurns > MAX_USER_MESSAGES) {
    await count('telegram', { limit_hits: 1 });
    await sendMessage(chatId, t.chat.limit, { buttons: book() });
    return;
  }
  if (!process.env.ANTHROPIC_API_KEY || !(await budgetLeft())) {
    await sendMessage(chatId, t.chat.unavailable, { buttons: book() });
    return;
  }
  if (!(await takeIpSlot(hashIp(`tg:${msg.from?.id ?? chatId}`)))) {
    await count('telegram', { limit_hits: 1 });
    await sendMessage(chatId, t.chat.limit, { buttons: book() });
    return;
  }
  await count('telegram', { messages: 1, conversations: userTurns === 1 ? 1 : 0 });
  await sendTyping(chatId);

  const visitorTurn = { role: 'user' as const, content: text.slice(0, MAX_USER_CHARS) };
  const notes = [
    "The visitor is chatting with you in Telegram, not on the website. The booking button opens the booking form on Saliway's website.",
    `The visitor's Telegram app is set to ${locale === 'sv' ? 'Swedish' : 'a language other than Swedish'}.`,
    `This is message ${userTurns} of at most ${MAX_USER_MESSAGES} in this conversation.`,
  ];
  if (conv.bookingShown) notes.push('The booking button was already shown in this conversation. Do not show it again unless the visitor asks for it.');

  const answer = await askSali([...conv.messages, visitorTurn], notes);
  if (answer.failed || (!answer.text.trim() && !answer.booking)) {
    // Nothing is saved, as on the website: the visitor can simply ask again.
    await sendMessage(chatId, t.chat.unavailable, { buttons: book() });
    return;
  }

  const reply = answer.text.trim() || t.common.ctaPrimary;
  await sendMessage(chatId, reply, answer.booking ? { buttons: book(answer.booking.summary) } : {});
  if (answer.booking) await count('telegram', { bookings: 1 });
  await saveConversation(chatId, {
    messages: [...conv.messages, visitorTurn, { role: 'assistant', content: reply.slice(0, MAX_ASSISTANT_CHARS) }],
    bookingShown: conv.bookingShown || Boolean(answer.booking),
  });
}
