import { defineRouting } from 'next-intl/routing';
import { ARTICLES, type ArticleId } from '@/lib/articles/registry';

/** One address per article and language, from lib/articles/registry.ts (client decision 2026-12-29). */
const ARTICLE_PATHNAMES = Object.fromEntries(
  ARTICLES.map((a) => [`/articles/${a.id}`, { sv: `/artiklar/${a.slug.sv}`, en: `/articles/${a.slug.en}` }]),
) as Record<`/articles/${ArticleId}`, { sv: string; en: string }>;

// Swedish is the default language. English is the second language.
// brand guide, section 11: the root "/" redirects to "/sv".
export const routing = defineRouting({
  locales: ['sv', 'en'],
  defaultLocale: 'sv',
  localePrefix: 'always',
  // No browser-language detection and no locale cookie:
  // "/" always goes to "/sv", and the site sets no cookies (client brief, section 10).
  localeDetection: false,
  localeCookie: false,
  // hreflang links are set in the page metadata instead.
  alternateLinks: false,
  pathnames: {
    '/': '/',
    '/services': { sv: '/tjanster', en: '/services' },
    // One page per service (client decision 2026-12-12). Same order as services.items in the messages.
    '/services/mapping': { sv: '/tjanster/ai-kartlaggning', en: '/services/ai-opportunity-audit' },
    '/services/automation': { sv: '/tjanster/ai-automatisering', en: '/services/ai-automation' },
    '/services/training': { sv: '/tjanster/utbildning-och-overlamning', en: '/services/training-and-handover' },
    // Fourth service (client request 2026-12-14).
    '/services/website': { sv: '/tjanster/webbdesign', en: '/services/website-design' },
    // Fifth service (client decision 2026-12-22).
    '/services/chatbot': { sv: '/tjanster/ai-chattbot', en: '/services/ai-chatbot' },
    // "How it works" has its own page (client request 2026-12-12).
    '/how-it-works': { sv: '/sa-fungerar-det', en: '/how-it-works' },
    '/about': { sv: '/om-oss', en: '/about' },
    '/contact': { sv: '/kontakt', en: '/contact' },
    '/privacy': { sv: '/integritetspolicy', en: '/privacy' },
    // Job matching (client request 2026-12-23). The website links to it (client request
    // 2026-12-23). Test phase: not in PAGES, so not in the sitemap, and noindex.
    '/jobs': { sv: '/jobbmatchning', en: '/job-matching' },
    // The personal link in the emails. It signs the person in and goes on to the account.
    '/jobs/page': { sv: '/jobbmatchning/din-sida', en: '/job-matching/your-page' },
    // Accounts (client request 2026-12-23). Not in the sitemap, and noindex.
    '/account': { sv: '/konto', en: '/account' },
    '/account/sign-in': { sv: '/konto/logga-in', en: '/account/sign-in' },
    '/account/sign-up': { sv: '/konto/skapa', en: '/account/sign-up' },
    // Articles (client decision 2026-12-29). The page exists only when an approved article exists.
    '/articles': { sv: '/artiklar', en: '/articles' },
    ...ARTICLE_PATHNAMES,
  },
});

export type AppLocale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;

/** The service pages, in the same order as services.items in the messages. */
export const SERVICE_PAGES = ['/services/mapping', '/services/automation', '/services/training', '/services/website', '/services/chatbot'] as const satisfies readonly AppPathname[];
export type ServicePage = (typeof SERVICE_PAGES)[number];

export const PAGES: AppPathname[] = ['/', '/services', ...SERVICE_PAGES, '/how-it-works', '/about', '/contact', '/privacy'];
