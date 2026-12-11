// Sali, the chat assistant (GLOSSARY.md). One request = one answer, streamed as NDJSON lines:
//   {"t":"text","v":"..."}        part of the answer
//   {"t":"booking","summary":"..."} show the booking button, with the Summary for Saliway when not empty
//   {"t":"stop","reason":"limit" | "unavailable"}  no (further) answer; the widget shows the form link
// Nothing is stored here except numbers (lib/sali/guards.ts). The conversation itself lives in the visitor's tab.
import Anthropic from '@anthropic-ai/sdk';
import { BOOKING_TOOL_NAME, SYSTEM_PROMPT } from '@/lib/sali/prompt';
import { MAX_USER_MESSAGES, addSpend, budgetLeft, costMicroUsd, hashIp, takeIpSlot } from '@/lib/sali/guards';

export const runtime = 'nodejs';
export const maxDuration = 30;

const MODEL = 'claude-haiku-5-5';
const MAX_USER_CHARS = 1000;
const MAX_ASSISTANT_CHARS = 4000;
const MAX_SUMMARY_CHARS = 600;

type ChatTurn = { role: 'user' | 'assistant'; content: string };
type Body = { locale: 'sv' | 'en'; messages: ChatTurn[]; bookingShown: boolean };

const BOOKING_TOOL: Anthropic.Tool = {
  name: BOOKING_TOOL_NAME,
  description:
    'Shows the visitor a button to the booking form ("Book a call"). The summary is prefilled in the form, where the visitor can read and change it before sending.',
  strict: true,
  input_schema: {
    type: 'object',
    properties: {
      summary: {
        type: 'string',
        description:
          'Summary for the Saliway team: up to three short lines (Business, Problem, Starter task), labels in the language of the conversation. Empty string when nothing is known yet. No personal data.',
      },
    },
    required: ['summary'],
    additionalProperties: false,
  },
};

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
  if (userTurns > MAX_USER_MESSAGES) return stopResponse('limit');
  if (!process.env.ANTHROPIC_API_KEY) return stopResponse('unavailable');
  if (!(await budgetLeft())) return stopResponse('unavailable');
  if (!(await takeIpSlot(hashIp(clientIp(request))))) return stopResponse('limit');

  // Per-request facts as a mid-conversation system message after the last user turn,
  // so the cached system prompt stays the same for every request.
  const notes = [
    `The visitor is on the ${body.locale === 'sv' ? 'Swedish' : 'English'} version of the website.`,
    `This is message ${userTurns} of at most ${MAX_USER_MESSAGES} in this conversation.`,
  ];
  if (body.bookingShown) notes.push('The booking button was already shown in this conversation. Do not show it again unless the visitor asks for it.');

  const messages: Anthropic.MessageParam[] = [...body.messages, { role: 'system', content: notes.join('\n') }];
  const client = new Anthropic({ maxRetries: 1, timeout: 25_000 });

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (obj: object) => controller.enqueue(encoder.encode(line(obj)));
      let sentText = false;
      try {
        const answer = client.messages.stream({
          model: MODEL,
          max_tokens: 2000,
          output_config: { effort: 'low' },
          cache_control: { type: 'ephemeral' },
          system: SYSTEM_PROMPT,
          tools: [BOOKING_TOOL],
          messages,
        });
        for await (const event of answer) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            sentText = true;
            send({ t: 'text', v: event.delta.text });
          }
        }
        const final = await answer.finalMessage();
        await addSpend(costMicroUsd(final.usage));

        if (final.stop_reason === 'refusal') {
          send({ t: 'stop', reason: 'unavailable' });
        } else {
          const call = final.content.find(
            (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use' && b.name === BOOKING_TOOL_NAME,
          );
          const summary = (call?.input as { summary?: unknown } | undefined)?.summary;
          if (call) {
            // An empty summary still shows the booking button, just without the summary card.
            send({ t: 'booking', summary: typeof summary === 'string' ? summary.trim().slice(0, MAX_SUMMARY_CHARS) : '' });
          } else if (!sentText) {
            send({ t: 'stop', reason: 'unavailable' });
          }
        }
      } catch (err) {
        if (err instanceof Anthropic.RateLimitError) console.error('[sali] Rate limited by the AI service');
        else if (err instanceof Anthropic.APIError) console.error(`[sali] AI service error ${err.status}:`, err.message);
        else console.error('[sali] Chat failed:', err instanceof Error ? err.message : err);
        send({ t: 'stop', reason: 'unavailable' });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, { headers: ndjsonHeaders });
}
