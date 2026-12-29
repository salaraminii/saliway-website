import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { Inter } from 'next/font/google';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { WEB_ANALYTICS, getSiteUrl, isIndexable } from '@/lib/site';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import ChatWidget from '@/components/ChatWidget';
import BackToTop from '@/components/BackToTop';
import SamePageScroll from '@/components/SamePageScroll';
import LanguageScroll from '@/components/LanguageScroll';
import { Analytics } from '@vercel/analytics/next';
import '../globals.css';

// Brand guide 10.2: Inter only, loaded by next/font (no runtime CDN).
// preload: false -> the browser downloads only the subset a page really uses
// (Swedish å, ä, ö, é are in "latin"), instead of preloading both files.
const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  // Optical size: large titles use the finer "Inter Display" letters, small text stays as it was.
  axes: ['opsz'],
  display: 'swap',
  variable: '--font-inter',
  preload: false,
});

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Only /sv and /en exist. A path like /favicon.ico or /x.y (dots skip proxy.ts) is a 404 at once,
// instead of rendering the pages with "favicon.ico" as the language (that crashed with a 500, audit 2026-12-15).
export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: '#FFFFFF',
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const common = await getTranslations({ locale: hasLocale(routing.locales, locale) ? locale : 'sv', namespace: 'common' });
  return {
    metadataBase: getSiteUrl(),
    title: {
      default: `${common('brand')} – ${common('tagline')}`,
      template: `%s | ${common('brand')}`,
    },
    applicationName: common('brand'),
    icons: {
      icon: [
        { url: '/brand/saliway-icon-32.png', sizes: '32x32', type: 'image/png' },
        { url: '/brand/saliway-icon.svg', type: 'image/svg+xml' },
      ],
      apple: [{ url: '/brand/saliway-icon-180.png', sizes: '180x180' }],
    },
    openGraph: { siteName: common('brand'), type: 'website' },
    twitter: { card: 'summary_large_image' },
    // The switch is SEARCH_ENGINES_OPEN in lib/site.ts. Closed: "noindex", but links may be followed, so a search engine
    // that already knows one page finds the "noindex" of the others too.
    robots: isIndexable()
      ? { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 }
      : { index: false, follow: true },
    // The code from Google Search Console and Bing Webmaster Tools, when the site opens for search.
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : undefined,
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const common = await getTranslations('common');

  return (
    // data-scroll-behavior: Next.js 16 turns off the smooth scrolling (globals.css) while it changes page,
    // so a new page always opens at the top instead of gliding down to the middle (bug found 2026-12-12).
    <html lang={locale} className={inter.variable} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only rounded-control bg-white px-4 py-3 font-medium text-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          {common('skipToContent')}
        </a>
        {/* Messages are passed as props, so no message catalogue is sent to the browser. */}
        <NextIntlClientProvider messages={null}>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
          <BackToTop label={common('backToTop')} />
          <SamePageScroll />
          <LanguageScroll />
          <ChatWidget labels={(await getMessages()).chat} locale={locale} bookLabel={common('ctaPrimary')} />
        </NextIntlClientProvider>
        {/* Visitor statistics (lib/site.ts, WEB_ANALYTICS): only on Vercel, where the script exists. */}
        {WEB_ANALYTICS && process.env.VERCEL === '1' && <Analytics />}
      </body>
    </html>
  );
}
