// One answer from Sali, the same for every channel (website chat and Telegram). Server only.
// The caller checks the guards first; this module calls the AI model and adds the cost to this month.
import Anthropic from '@anthropic-ai/sdk';
import { BOOKING_TOOL_NAME, SYSTEM_PROMPT } from './prompt';
import { addSpend, costMicroUsd } from './guards';

const MODEL = 'claude-haiku-5-5';
export const MAX_USER_CHARS = 1000;
export const MAX_ASSISTANT_CHARS = 4000;
const MAX_SUMMARY_CHARS = 600;

export type ChatTurn = { role: 'user' | 'assistant'; content: string };

export type SaliAnswer = {
  text: string;
  /** Sali called the booking tool. The summary may be empty: then only the button is shown. */
  booking: { summary: string } | null;
  /** The AI service failed or refused. The channel shows its "can't answer now" text. */
  failed: boolean;
};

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

/**
 * Asks Sali for the next answer. `notes` are per-request facts (channel, message number, ...),
 * sent as a mid-conversation system message after the last user turn, so the cached system prompt stays the same.
 * `onText` receives the answer while it is written (the website streams it).
 */
export async function askSali(
  conversation: ChatTurn[],
  notes: string[],
  onText?: (part: string) => void,
): Promise<SaliAnswer> {
  const messages: Anthropic.MessageParam[] = [...conversation, { role: 'system', content: notes.join('\n') }];
  const client = new Anthropic({ maxRetries: 1, timeout: 25_000 });
  let text = '';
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
        text += event.delta.text;
        onText?.(event.delta.text);
      }
    }
    const final = await answer.finalMessage();
    await addSpend(costMicroUsd(final.usage));

    if (final.stop_reason === 'refusal') return { text, booking: null, failed: true };
    const call = final.content.find(
      (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use' && b.name === BOOKING_TOOL_NAME,
    );
    const summary = (call?.input as { summary?: unknown } | undefined)?.summary;
    return {
      text,
      booking: call ? { summary: typeof summary === 'string' ? summary.trim().slice(0, MAX_SUMMARY_CHARS) : '' } : null,
      failed: false,
    };
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) console.error('[sali] Rate limited by the AI service');
    else if (err instanceof Anthropic.APIError) console.error(`[sali] AI service error ${err.status}:`, err.message);
    else console.error('[sali] Answer failed:', err instanceof Error ? err.message : err);
    return { text, booking: null, failed: true };
  }
}
