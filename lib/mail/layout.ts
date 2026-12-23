// The look of all emails: the logo, a white card, and a short footer that says who we are and why the email came.
// Tables and inline styles, because mail programs (above all Outlook) ignore most CSS. Every part also has a plain text,
// so the two versions of an email always say the same. All values are escaped here and nowhere else.
import type { AppLocale } from '@/i18n/routing';
import { LOGO } from './logo';

// Brand guide 4.1 and 4.2.
const C = { navy: '#0F1B33', blue: '#2563EB', ink: '#1E293B', muted: '#64748B', line: '#E2E8F0', bg: '#F8FAFC', white: '#FFFFFF' };
const FONT = "font-family:Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export type Part = { html: string; text: string };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const title = (text: string): Part => ({
  html: `<h1 style="margin:0 0 12px;font-size:26px;line-height:1.25;font-weight:700;color:${C.navy}">${esc(text)}</h1>`,
  text,
});

export const heading = (text: string): Part => ({
  html: `<h2 style="margin:28px 0 4px;font-size:18px;line-height:1.35;font-weight:700;color:${C.navy}">${esc(text)}</h2>`,
  text: text.toUpperCase(),
});

export const paragraph = (text: string): Part => ({ html: `<p style="margin:0 0 16px">${esc(text)}</p>`, text });

export const small = (text: string): Part => ({
  html: `<p style="margin:0 0 12px;font-size:14px;line-height:1.55;color:${C.muted}">${esc(text)}</p>`,
  text,
});

export const lines = (...rows: string[]): Part => ({ html: `<p style="margin:24px 0 0">${rows.map(esc).join('<br>')}</p>`, text: rows.join('\n') });

export const codeBox = (code: string): Part => ({
  html:
    `<p style="margin:20px 0;padding:18px 12px;border:1px solid ${C.line};border-radius:10px;background-color:${C.bg};text-align:center;` +
    `font-size:30px;line-height:1.2;font-weight:700;letter-spacing:8px;color:${C.navy}">${esc(code)}</p>`,
  text: code,
});

export const button = (label: string, url: string): Part => ({
  html:
    `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0"><tr><td bgcolor="${C.blue}" style="border-radius:10px;background-color:${C.blue}">` +
    `<a href="${esc(url)}" style="display:inline-block;border-radius:10px;background-color:${C.blue};padding:14px 24px;font-size:16px;font-weight:700;color:${C.white};text-decoration:none">${esc(label)}</a>` +
    `</td></tr></table>`,
  text: `${label}: ${url}`,
});

/** Numbered steps: the number in a blue circle, then a title and one or two sentences. */
export const steps = (items: { title: string; text: string }[]): Part => ({
  html:
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">` +
    items
      .map(
        (item, i) =>
          `<tr><td width="44" valign="top" style="padding:14px 0 0"><div style="width:30px;height:30px;border-radius:15px;background-color:${C.blue};` +
          `color:${C.white};font-size:15px;line-height:30px;font-weight:700;text-align:center">${i + 1}</div></td>` +
          `<td valign="top" style="padding:14px 0 0"><strong style="color:${C.navy}">${esc(item.title)}</strong><br>${esc(item.text)}</td></tr>`,
      )
      .join('') +
    `</table>`,
  text: items.map((item, i) => `${i + 1}. ${item.title}\n   ${item.text}`).join('\n'),
});

export type JobPart = { headline: string; facts: string; notes: { label: string; text: string }[]; deadline: string; open: string; url: string };

export const job = (j: JobPart): Part => ({
  html:
    `<div style="border-top:1px solid ${C.line};padding:20px 0">` +
    `<p style="margin:0;font-size:18px;line-height:1.35;font-weight:700;color:${C.navy}">${esc(j.headline)}</p>` +
    `<p style="margin:4px 0 0;font-size:14px;color:${C.muted}">${esc(j.facts)}</p>` +
    j.notes.map((n) => `<p style="margin:12px 0 0"><strong style="font-size:14px;color:${C.navy}">${esc(n.label)}</strong><br>${esc(n.text)}</p>`).join('') +
    (j.deadline ? `<p style="margin:12px 0 0;font-weight:700;color:${C.navy}">${esc(j.deadline)}</p>` : '') +
    `<p style="margin:12px 0 0"><a href="${esc(j.url)}" style="font-weight:700;color:${C.blue}">${esc(j.open)}</a></p></div>`,
  text: [j.headline, j.facts, ...j.notes.map((n) => `${n.label}: ${n.text}`), j.deadline, `${j.open}: ${j.url}`].filter(Boolean).join('\n'),
});

/**
 * The name at the top. The picture is only for longer emails: a picture in a short email counts as a sign of spam
 * (SpamAssassin rule HTML_IMAGE_ONLY, measured 2026-12-23). The others get the name as text, with the blue line.
 */
const LOGO_PICTURE =
  `<img src="cid:${LOGO.cid}" width="${LOGO.width}" height="${LOGO.height}" alt="Saliway" ` +
  `style="display:block;border:0;${FONT};font-size:22px;font-weight:700;color:${C.navy}">`;
const LOGO_TEXT = `<span style="${FONT};font-size:24px;line-height:1.3;font-weight:700;color:${C.navy};border-bottom:2px solid ${C.blue}">Saliway</span>`;

/** Puts the parts together. `footer`: why the person gets this email, and who we are. */
export function layout(
  locale: AppLocale,
  subject: string,
  parts: Part[],
  footer: string[],
  picture = false,
): { subject: string; html: string; text: string } {
  return {
    subject,
    html:
      `<!DOCTYPE html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
      `<title>${esc(subject)}</title></head><body style="margin:0;padding:0;background-color:${C.bg}">` +
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${C.bg}"><tr><td align="center" style="padding:24px 12px">` +
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;border:1px solid ${C.line};border-radius:16px;background-color:${C.white}">` +
      `<tr><td align="left" style="padding:24px 28px 0">${picture ? LOGO_PICTURE : LOGO_TEXT}</td></tr>` +
      `<tr><td align="left" style="padding:20px 28px 28px;${FONT};font-size:16px;line-height:1.6;color:${C.ink}">${parts.map((p) => p.html).join('')}</td></tr></table>` +
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px"><tr>` +
      `<td align="left" style="padding:16px 28px;${FONT};font-size:13px;line-height:1.55;color:${C.muted}">${footer.map(esc).join('<br>')}</td></tr></table>` +
      `</td></tr></table></body></html>`,
    text: `${parts.map((p) => p.text).join('\n\n')}\n\n--\n${footer.join('\n')}\n`,
  };
}
