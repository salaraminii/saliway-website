import en from '@/messages/en.json';
import sv from '@/messages/sv.json';
import { PAGES, SERVICE_PAGES, type AppLocale, type AppPathname } from '@/i18n/routing';
import { absoluteUrl } from '@/lib/metadata';
import { loadArticle, visibleArticles } from '@/lib/articles/content';
import { BOOKING_URL, CONTACT_EMAIL, CONTACT_PHONE, LINKEDIN_URL, TELEGRAM_URL, WORK_LINKS } from '@/lib/site';

// /llms.txt (llmstxt.org): a short plain-text summary of Saliway for AI answer engines (client request 2026-12-14).
// Built only from the site texts in messages/*.json, so it always says the same as the pages.
// English first (the file's main language), then Swedish.

export const dynamic = 'force-static';

type Messages = typeof en;

/** Name of each page in the list, from the menu and page titles. */
function pageName(m: Messages, href: AppPathname): string {
  const services = m.services.items;
  switch (href) {
    case '/':
      return m.common.brand;
    case '/services':
      return m.nav.services;
    case '/how-it-works':
      return m.home.how.title;
    case '/about':
      return m.nav.about;
    case '/contact':
      return m.nav.contact;
    case '/privacy':
      return m.nav.privacy;
    case '/articles':
      return m.articles.title;
    default:
      return services[SERVICE_PAGES.indexOf(href as (typeof SERVICE_PAGES)[number])].title;
  }
}

/** The body for one language. `h` is the heading level for its sections ("##" for English, "###" under "## Svenska"). */
function section(locale: AppLocale, m: Messages, h: string): string[] {
  const contact = [
    CONTACT_EMAIL ? `- ${m.contact.form.email}: ${CONTACT_EMAIL}` : null,
    CONTACT_PHONE ? `- ${CONTACT_PHONE}` : null,
    BOOKING_URL ? `- ${m.contact.booking.title}: ${BOOKING_URL}` : null,
    `- ${m.nav.contact}: ${absoluteUrl(locale, '/contact')}`,
    LINKEDIN_URL ? `- ${m.common.linkedin}: ${LINKEDIN_URL}` : null,
    `- Telegram: ${TELEGRAM_URL}`,
  ].filter((line): line is string => line !== null);

  // Approved articles (client decision 2026-12-29), newest first.
  const articles = visibleArticles().map((a) => ({ href: `/articles/${a.id}` as AppPathname, article: loadArticle(a, locale) }));

  return [
    m.llms.area,
    m.llms.languages,
    '',
    `${h} ${m.home.work.title}`,
    ...m.home.work.items.map((w, i) => `- ${w.title}: ${w.text}${WORK_LINKS[i] ? ` ${WORK_LINKS[i]}` : ''}`),
    '',
    `${h} ${m.nav.services}`,
    '',
    ...m.services.items.map(
      (s, i) => `- [${s.title}](${absoluteUrl(locale, SERVICE_PAGES[i])}): ${s.summary} ${m.services.prices[i].long}`,
    ),
    m.services.priceText,
    '',
    ...(articles.length
      ? [`${h} ${m.articles.title}`, '', ...articles.map(({ href, article }) => `- [${article.title}](${absoluteUrl(locale, href)}): ${article.description}`), '']
      : []),
    `${h} ${m.home.how.title}`,
    '',
    ...m.steps.items.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`),
    '',
    ...m.home.about.principles.map((p) => `- ${p}`),
    `- ${m.contact.firstCall}`,
    '',
    `${h} ${m.contact.faq.title}`,
    '',
    ...m.contact.faq.items.map((f) => `- ${f.q} ${f.a}`),
    '',
    `${h} ${m.nav.contact}`,
    '',
    ...contact,
    '',
    `${h} ${m.llms.pagesTitle}`,
    '',
    ...PAGES.map((href) => `- [${pageName(m, href)}](${absoluteUrl(locale, href)})`),
    ...(articles.length ? [`- [${m.articles.title}](${absoluteUrl(locale, '/articles')})`] : []),
  ];
}

export function GET() {
  const text = [
    `# ${en.common.brand}`,
    '',
    `> ${en.common.eyebrow}. ${en.home.hero.lead}`,
    '',
    ...section('en', en, '##'),
    '',
    `## ${en.nav.languageSwitch}`,
    '',
    `> ${sv.common.eyebrow}. ${sv.home.hero.lead}`,
    '',
    ...section('sv', sv, '###'),
    '',
  ].join('\n');

  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
