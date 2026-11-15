import { defineRouting } from 'next-intl/routing';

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
    '/about': { sv: '/om-mig', en: '/about' },
    '/contact': { sv: '/kontakt', en: '/contact' },
    '/privacy': { sv: '/integritetspolicy', en: '/privacy' },
  },
});

export type AppLocale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;

export const PAGES: AppPathname[] = ['/', '/services', '/about', '/contact', '/privacy'];
