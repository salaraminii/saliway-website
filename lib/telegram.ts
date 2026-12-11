// Minimal Telegram Bot API client (https://core.telegram.org/bots/api). Server only.
// TELEGRAM_API_BASE is only set in local tests, to point at a fake Telegram server.
export type InlineButton = { text: string; url: string };
export type SendOptions = {
  /** Links in the text, as Telegram HTML (<a href="...">). Plain text otherwise. */
  html?: boolean;
  /** One button row under the message (for example "Book a call"). */
  buttons?: InlineButton[];
  /** Quick replies above the keyboard; tapping one sends its text. */
  quickReplies?: string[];
};

export function telegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

async function call(method: string, body: object): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return false;
  const base = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org';
  try {
    const res = await fetch(`${base}/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      // The description never contains the token; the URL (which does) is not logged.
      const info = (await res.json().catch(() => null)) as { description?: string } | null;
      console.error(`[telegram] ${method} failed: ${res.status} ${info?.description ?? ''}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`[telegram] ${method} error:`, err instanceof Error ? err.name : 'unknown');
    return false;
  }
}

export function sendMessage(chatId: number | string, text: string, opts: SendOptions = {}): Promise<boolean> {
  const replyMarkup = opts.buttons?.length
    ? { inline_keyboard: [opts.buttons] }
    : opts.quickReplies?.length
      ? { keyboard: opts.quickReplies.map((t) => [{ text: t }]), resize_keyboard: true, one_time_keyboard: true }
      : undefined;
  return call('sendMessage', {
    chat_id: chatId,
    text: text.slice(0, 4096),
    ...(opts.html ? { parse_mode: 'HTML' } : {}),
    link_preview_options: { is_disabled: true },
    ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
  });
}

export function sendTyping(chatId: number | string): Promise<boolean> {
  return call('sendChatAction', { chat_id: chatId, action: 'typing' });
}

/** Text for Telegram HTML mode: only &, < and > need escaping. */
export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
