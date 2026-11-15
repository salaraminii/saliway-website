import type { Metadata } from 'next';
import { getPathname } from '@/i18n/navigation';
import { routing, type AppLocale, type AppPathname } from '@/i18n/routing';
import { getSiteUrl } from './site';

const BRAND = 'Saliway';

// Logo on navy, 1200 x 620 (saliway-logo-pack, brand guide 3.2: "social media").
export const OG_IMAGE = {
  url: '/brand/saliway-logo-white-on-navy.png',
  width: 1200,
  height: 620,
  alt: BRAND,
};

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

type PageMetaInput = {
  locale: AppLocale;
  href: AppPathname;
  /** Page name. The layout adds "| Saliway". Ignored when `absoluteTitle` is set. */
  title?: string;
  absoluteTitle?: string;
  description: string;
};

export function pageMetadata({ locale, href, title, absoluteTitle, description }: PageMetaInput): Metadata {
  const fullTitle = absoluteTitle ?? `${title} | ${BRAND}`;
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: {
      canonical: absoluteUrl(locale, href),
      languages: languageAlternates(href),
    },
    openGraph: {
      type: 'website',
      siteName: BRAND,
      title: fullTitle,
      description,
      url: absoluteUrl(locale, href),
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
