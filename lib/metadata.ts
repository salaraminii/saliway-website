import type { Metadata } from 'next';
import { getPathname } from '@/i18n/navigation';
import { routing, type AppLocale, type AppPathname } from '@/i18n/routing';
import { shareName } from './pages';
import { getSiteUrl, siteHref } from './site';
import en from '@/messages/en.json';
import sv from '@/messages/sv.json';

const BRAND = 'Saliway';

export function absoluteUrl(locale: AppLocale, href: AppPathname): string {
  return new URL(getPathname({ locale, href }), getSiteUrl()).toString();
}

/** hreflang for sv, en and x-default (= sv), brand guide section 11. */
export function languageAlternates(href: AppPathname) {
  return {
    ...Object.fromEntries(routing.locales.map((l) => [l, absoluteUrl(l, href)])),
    'x-default': absoluteUrl(routing.defaultLocale, href),
  };
}

/**
 * The picture that LinkedIn, Facebook, WhatsApp and others show with a link: the title and the photo of the page
 * (app/[locale]/share/[file]/route.tsx). Set on every page, because a page's own openGraph settings replace the ones
 * from the layout.
 */
export function shareImage(locale: AppLocale, href: AppPathname) {
  return { url: siteHref(`/${locale}/share/${shareName(href)}.jpg`), width: 1200, height: 630, type: 'image/jpeg', alt: `${BRAND} – ${{ sv, en }[locale].common.tagline}` };
}

/** og:locale of each language (audit 2026-12-15, SEO-03). The English texts use British spelling ("practise"). */
const OG_LOCALE: Record<AppLocale, string> = { sv: 'sv_SE', en: 'en_GB' };

type PageMetaInput = {
  locale: AppLocale;
  href: AppPathname;
  /** Page name. The layout adds "| Saliway". Ignored when `absoluteTitle` is set. */
  title?: string;
  absoluteTitle?: string;
  description: string;
  /** Article pages: dates and author for og:type article (client decision 2026-12-29). */
  article?: { published: string; modified?: string; author: string };
  /** Own share image, for example an article's (app/[locale]/articles/[article]/opengraph-image.tsx). */
  image?: { url: string; width: number; height: number; alt: string };
};

export function pageMetadata({ locale, href, title, absoluteTitle, description, article, image }: PageMetaInput): Metadata {
  const fullTitle = absoluteTitle ?? `${title} | ${BRAND}`;
  const images = [image ?? shareImage(locale, href)];
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: {
      canonical: absoluteUrl(locale, href),
      languages: languageAlternates(href),
    },
    openGraph: {
      ...(article
        ? { type: 'article', publishedTime: article.published, modifiedTime: article.modified ?? article.published, authors: [article.author] }
        : { type: 'website' }),
      siteName: BRAND,
      title: fullTitle,
      description,
      url: absoluteUrl(locale, href),
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images,
    },
  };
}
