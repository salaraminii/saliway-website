import type { MetadataRoute } from 'next';
import { PAGES, routing } from '@/i18n/routing';
import { absoluteUrl, languageAlternates } from '@/lib/metadata';
import { pageInfo } from '@/lib/pages';
import { PHOTOS } from '@/lib/photos';
import { siteHref } from '@/lib/site';

/** Every public page in both languages, with its real last change and its photo. No "priority": Google ignores it. */
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap((href) => {
    const { photo, updated } = pageInfo(href);
    return routing.locales.map((locale) => ({
      url: absoluteUrl(locale, href),
      lastModified: updated,
      alternates: { languages: languageAlternates(href) },
      images: [siteHref(PHOTOS[photo].src)],
    }));
  });
}
