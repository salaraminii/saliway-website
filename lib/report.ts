// Messages to Salar outside the website (GLOSSARY.md: Morning report, Request alert). Server only.
// Telegram gets numbers and facts without personal data only (client decision 2026-12-11, GDPR):
// names, emails, companies and messages stay in the email notification (lib/notify.ts).
import { Resend } from 'resend';
import type { ConsultationRequest } from './consultation';
import { db, swedishDay } from './sali/db';
import { spendOf, MONTHLY_BUDGET_MICRO_USD } from './sali/guards';
import { statsOf } from './sali/stats';
import { sendMessage } from './telegram';

const adminChat = () => process.env.TELEGRAM_ADMIN_CHAT_ID;

/** A short Telegram message to Salar about a new Consultation request. No personal data. */
export async function sendRequestAlert(req: ConsultationRequest): Promise<void> {
  const chat = adminChat();
  if (!chat) return;
  await sendMessage(
    chat,
    [
      'Ny förfrågan via formuläret.',
      `Språk: ${req.locale}`,
      `Företagsstorlek: ${req.companySize ?? 'inte angiven'}`,
      'Alla uppgifter finns i din e-post.',
    ].join('\n'),
  );
}

/** Consultation requests sent on one Swedish day. Null when they can't be counted. */
async function requestsOn(day: string): Promise<number | null> {
  const supabase = db();
  if (!supabase) return 0;
  const { data, error } = await supabase.rpc('report_requests_on', { p_day: day });
  if (error) {
    console.error('[report] Request count failed:', error.message);
    return null;
  }
  return Number(data ?? 0);
}

/** The day before `now`, in Sweden. */
export function yesterdayInSweden(now = new Date()): string {
  const d = new Date(`${swedishDay(now)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const usd = (micro: number) => (micro / 1_000_000).toFixed(2).replace('.', ',');
const unknown = 'kunde inte läsas';

/** The Morning report text for one day (Swedish, like the email notification). */
export async function buildMorningReport(day: string): Promise<string> {
  const [stats, requests, spend] = await Promise.all([statsOf(day), requestsOn(day), spendOf(day.slice(0, 7))]);
  const date = new Date(`${day}T12:00:00Z`).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const month = new Date(`${day}T12:00:00Z`).toLocaleDateString('sv-SE', { month: 'long', timeZone: 'UTC' });

  const lines = [`Saliway – morgonrapport för ${date}`, ''];
  if (!stats) {
    lines.push(`Chattstatistik: ${unknown}`);
  } else {
    const { web, telegram } = stats;
    const quiet = web.messages + telegram.messages + web.limit_hits + telegram.limit_hits === 0 && requests === 0;
    if (quiet) {
      lines.push('Inga konversationer i går. Allt är igång.');
    } else {
      lines.push(
        `Webbchatten: ${plural(web.conversations, 'konversation', 'konversationer')}, ${plural(web.messages, 'meddelande', 'meddelanden')}`,
        `Telegram: ${plural(telegram.conversations, 'konversation', 'konversationer')}, ${plural(telegram.messages, 'meddelande', 'meddelanden')}`,
        `Bokningsknappen visades: ${plural(web.bookings + telegram.bookings, 'gång', 'gånger')}`,
        `Gränsen nåddes: ${plural(web.limit_hits + telegram.limit_hits, 'gång', 'gånger')}`,
      );
    }
  }
  lines.push(`Förfrågningar via formuläret: ${requests ?? unknown}`);
  lines.push(`AI-kostnad i ${month}: ${spend === null ? unknown : `${usd(spend)} av ${usd(MONTHLY_BUDGET_MICRO_USD)} USD`}`);
  return lines.join('\n');
}

/**
 * Claims the report for this day, so it is sent once even if the timer fires twice.
 * Without Supabase (local tests) every call may send.
 */
export async function claimReport(day: string): Promise<boolean> {
  const supabase = db();
  if (!supabase) return true;
  const { data, error } = await supabase.rpc('report_claim', { p_day: day });
  if (error) {
    console.error('[report] Claim failed:', error.message);
    return false;
  }
  return data === true;
}

export type ReportResult = { email: boolean; telegram: boolean };

export async function sendMorningReport(day: string): Promise<ReportResult> {
  const text = await buildMorningReport(day);
  const chat = adminChat();

  const email = (async () => {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM;
    const to = process.env.NOTIFY_EMAIL;
    if (!apiKey || !from || !to) return false;
    try {
      const { error } = await new Resend(apiKey).emails.send({
        from,
        to,
        subject: text.split('\n')[0],
        text,
      });
      if (error) console.error('[report] Email failed:', error.message);
      return !error;
    } catch (err) {
      console.error('[report] Email error:', err instanceof Error ? err.message : err);
      return false;
    }
  })();

  const [sentEmail, sentTelegram] = await Promise.all([email, chat ? sendMessage(chat, text) : Promise.resolve(false)]);
  return { email: sentEmail, telegram: sentTelegram };
}
