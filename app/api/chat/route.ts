// Sali, the chat assistant (GLOSSARY.md). One request = one answer, streamed as NDJSON lines:
//   {"t":"text","v":"..."}        part of the answer
//   {"t":"booking","summary":"..."} show the booking button, with the Summary for Saliway when not empty
//   {"t":"stop","reason":"limit" | "unavailable"}  no (further) answer; the widget shows the form link
// Nothing is stored here except numbers (lib/sali/guards.ts, lib/sali/stats.ts). The conversation itself lives in the visitor's tab.
import { askSali, MAX_ASSISTANT_CHARS, MAX_USER_CHARS, type ChatTurn } from '@/lib/sali/engine';
import { MAX_USER_MESSAGES, budgetLeft, hashIp, takeIpSlot } from '@/lib/sali/guards';
import { count } from '@/lib/sali/stats';

export const runtime = 'nodejs';
export const maxDuration = 30;

type Body = { locale: 'sv' | 'en'; messages: ChatTurn[]; bookingShown: boolean };

function parseBody(raw: unknown): Body | null {
  if (!raw || typeof raw !== 'object') return null;
  const { locale, messages, bookingShown } = raw as Record<string, unknown>;
  if (locale !== 'sv' && locale !== 'en') return null;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_USER_MESSAGES * 2 + 1) return null;
  const turns: ChatTurn[] = [];
  for (const m of messages) {
    if (!m || typeof m !== 'object') return null;
    const { role, content } = m as Record<string, unknown>;
    if (role !== 'user' && role !== 'assistant') return null;
    if (typeof content !== 'string') return null;
    const text = content.trim();
    if (!text || text.length > (role === 'user' ? MAX_USER_CHARS : MAX_ASSISTANT_CHARS)) return null;
    turns.push({ role, content: text });
  }
  if (turns[0].role !== 'user' || turns[turns.length - 1].role !== 'user') return null;
  return { locale, messages: turns, bookingShown: bookingShown === true };
}

/** Only this website may call the chat. */
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return forwarded?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
}

const line = (obj: object) => JSON.stringify(obj) + '\n';

function stopResponse(reason: 'limit' | 'unavailable'): Response {
  return new Response(line({ t: 'stop', reason }), { headers: ndjsonHeaders });
}

const ndjsonHeaders = {
  'Content-Type': 'application/x-ndjson; charset=utf-8',
  'Cache-Control': 'no-store',
};

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return new Response('Forbidden', { status: 403 });

  let body: Body | null = null;
  try {
    body = parseBody(await request.json());
  } catch {
    body = null;
  }
  if (!body) return new Response('Bad request', { status: 400 });

  const userTurns = body.messages.filter((m) => m.role === 'user').length;
  if (userTurns > MAX_USER_MESSAGES) {
    await count('web', { limit_hits: 1 });
    return stopResponse('limit');
  }
  if (!process.env.ANTHROPIC_API_KEY) return stopResponse('unavailable');
  if (!(await budgetLeft())) return stopResponse('unavailable');
  if (!(await takeIpSlot(hashIp(clientIp(request))))) {
    await count('web', { limit_hits: 1 });
    return stopResponse('limit');
  }
  await count('web', { messages: 1, conversations: userTurns === 1 ? 1 : 0 });

  const notes = [
    `The visitor is on the ${body.locale === 'sv' ? 'Swedish' : 'English'} version of the website.`,
    `This is message ${userTurns} of at most ${MAX_USER_MESSAGES} in this conversation.`,
  ];
  if (body.bookingShown) notes.push('The booking button was already shown in this conversation. Do not show it again unless the visitor asks for it.');

  const conversation = body.messages;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (obj: object) => controller.enqueue(encoder.encode(line(obj)));
      try {
        const answer = await askSali(conversation, notes, (v) => send({ t: 'text', v }));
        if (answer.failed) {
          send({ t: 'stop', reason: 'unavailable' });
        } else if (answer.booking) {
          // An empty summary still shows the booking button, just without the summary card.
          send({ t: 'booking', summary: answer.booking.summary });
          await count('web', { bookings: 1 });
        } else if (!answer.text) {
          send({ t: 'stop', reason: 'unavailable' });
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, { headers: ndjsonHeaders });
}
