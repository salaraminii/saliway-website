// The emails of Job matching and accounts. Server only. How they are sent: lib/mail/send.ts. How they look: lib/mail/layout.ts.
//   code:    the sign-in code. It holds no link at all, because a link to a free address is what spam filters look for.
//   welcome: once, when a person has proved the email address for the first time (client request 2026-12-23).
//   daily:   the new jobs, why they fit, and the personal link that opens the account (client request 2026-12-23).
import { getPathname } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { button, codeBox, heading, job, layout, lines, paragraph, small, steps, title, type Part } from '@/lib/mail/layout';
import { sendMail, senderAddress, type MailResult } from '@/lib/mail/send';
import { siteHref } from '@/lib/site';
import en from '@/messages/en.json';
import sv from '@/messages/sv.json';
import type { Scored } from './ai';
import { pageLink, stopLink } from './links';
import { markMailed, newMatchesSince, type JobUser } from './store';
import { hasSearch, type JobMatch } from './types';

const TEXTS = { sv: sv.jobs.mail, en: en.jobs.mail };
const PAGE = { sv: sv.jobs.page, en: en.jobs.page };
const ACCOUNT = { sv: sv.account, en: en.account };

/** One job in the daily email. */
function jobPart(m: Scored, locale: AppLocale): Part {
  const p = PAGE[locale];
  const day = (d: string) =>
    new Date(`${d}T12:00:00Z`).toLocaleDateString(locale === 'sv' ? 'sv-SE' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  return job({
    headline: m.ad.headline,
    facts: [m.ad.employer, m.ad.municipality || m.ad.city, p.swedish[m.swedish], p.workplace[m.workplace]].filter(Boolean).join(' · '),
    notes: [
      { label: p.why, text: m.reason },
      { label: p.gap, text: m.gap },
    ].filter((n) => n.text),
    deadline: m.ad.deadline ? p.deadline.replace('{day}', day(m.ad.deadline)) : '',
    open: p.open,
    url: m.ad.url,
  });
}

/** The code is also in the subject, so it can be read without opening the email. */
export function sendCodeMail(to: string, code: string, locale: AppLocale): Promise<MailResult> {
  const { mail, mailFooter } = ACCOUNT[locale];
  const parts = [title(mail.title), paragraph(mail.intro), codeBox(code), small(mail.footer)];
  return sendMail({ to, ...layout(locale, mail.subject.replace('{code}', code), parts, [mailFooter.who]) });
}

export function sendWelcomeMail(user: Pick<JobUser, 'email' | 'name' | 'locale' | 'profile'>): Promise<MailResult> {
  const { welcome: t, mailFooter } = ACCOUNT[user.locale];
  // Ready = we can already search: with a CV, or with the job titles that the person chose.
  const ready = hasSearch(user.profile);
  const address = senderAddress();
  const parts = [
    title(user.name ? t.title.replace('{name}', () => user.name) : t.titlePlain),
    paragraph(ready ? t.intro : t.introNoCv),
    heading(t.stepsTitle),
    steps([...(ready ? [] : [t.steps.cv]), t.steps.search, t.steps.mail, t.steps.account]),
    button(ready ? t.button : t.buttonCv, siteHref(getPathname({ locale: user.locale, href: '/account' }))),
    ...(address ? [small(t.tip.replace('{address}', address))] : []),
    small(t.help),
    lines(t.regards, 'Saliway'),
  ];
  return sendMail({ to: user.email, name: user.name, ...layout(user.locale, t.subject, parts, [t.why, mailFooter.who], true) });
}

/** A saved job in the shape that the email needs. */
const fromSaved = (m: JobMatch): Scored => ({
  ad: {
    id: '', headline: m.headline, employer: m.employer, municipality: m.place, city: '', hours: '', employment: '',
    experienceRequired: false, licenceRequired: false, text: '', deadline: m.deadline, published: '', url: m.url,
  },
  score: m.score ?? 0,
  reason: m.reason,
  gap: m.gap,
  swedish: m.swedish,
  workplace: m.workplace,
});

const WEEK_MS = 7 * 86_400_000;
const WEEKLY_JOBS = 10;

/**
 * After a daily run: sends the email that is due today, if any. The person chooses how often in the account:
 * every day with new jobs, once a week with the best ones that are still new, or never.
 */
export async function sendDueMail(user: JobUser, matches: Scored[], day: string): Promise<MailResult | 'not-due'> {
  let jobs = matches;
  if (user.mailEvery === 'never') return 'not-due';
  if (user.mailEvery === 'week') {
    const weekAgo = new Date(Date.parse(day) - WEEK_MS).toISOString().slice(0, 10);
    if (user.lastMailDay && user.lastMailDay > weekAgo) return 'not-due';
    jobs = (await newMatchesSince(user.id, weekAgo, WEEKLY_JOBS)).map(fromSaved);
  }
  if (!jobs.length) return 'not-due';
  const result = await sendDailyMail(user, jobs);
  if (result === 'sent') await markMailed(user.id, day);
  return result;
}

export function sendDailyMail(user: JobUser, matches: Scored[]): Promise<MailResult> {
  const t = TEXTS[user.locale];
  const subject = matches.length === 1 ? t.dailySubjectOne : t.dailySubject.replace('{count}', String(matches.length));
  const parts = [
    title(subject),
    paragraph(user.cvUpdatedAt ? t.dailyIntro : t.dailyIntroNoCv),
    ...matches.map((m) => jobPart(m, user.locale)),
    button(t.dailyButton, pageLink(user.locale, user.id, user.linkVersion)),
  ];
  return sendMail({
    to: user.email,
    name: user.name,
    ...layout(user.locale, subject, parts, [t.dailyFooter, ACCOUNT[user.locale].mailFooter.who]),
    headers: {
      'List-Unsubscribe': `<${stopLink(user.id, user.linkVersion)}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  });
}
