// Files that the browser makes itself: nothing is sent to a server.
import type { JobMatch } from '@/lib/jobs/types';

export function download(name: string, type: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** A calendar file with one all-day event on the last day to apply (RFC 5545). */
export function deadlineCalendar(job: JobMatch, title: string): string {
  const esc = (s: string) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  const day = job.deadline!.replaceAll('-', '');
  const next = new Date(Date.parse(job.deadline!) + 86_400_000).toISOString().slice(0, 10).replaceAll('-', '');
  // Long lines are folded: at most 75 bytes each, and å, ä and ö count as two.
  const fold = (line: string) => line.match(/.{1,36}/gu)?.join('\r\n ') ?? '';
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Saliway//Job matching//EN', 'BEGIN:VEVENT',
    `UID:${job.id}@saliway`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc([job.employer, job.place, job.url].filter(Boolean).join('\n'))}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'TRIGGER:-P1D', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].map(fold).join('\r\n') + '\r\n';
}

/** A table that Excel opens with the right letters. A text that looks like a formula gets a mark in front. */
export function csv(rows: string[][]): string {
  const cell = (v: string) => `"${(/^[=+\-@\t]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  return `\ufeff${rows.map((r) => r.map(cell).join(';')).join('\r\n')}\r\n`;
}
