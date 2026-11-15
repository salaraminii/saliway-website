import type { MetadataRoute } from 'next';
import { PAGES, routing } from '@/i18n/routing';
import { absoluteUrl, languageAlternates } from '@/lib/metadata';

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap((href) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(locale, href),
      alternates: { languages: languageAlternates(href) },
    })),
  );
}
