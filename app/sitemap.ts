import type { MetadataRoute } from 'next';
import { PAGES, routing, type AppPathname } from '@/i18n/routing';
import { absoluteUrl, languageAlternates } from '@/lib/metadata';
import { pageInfo } from '@/lib/pages';
import { PHOTOS } from '@/lib/photos';
import { siteHref } from '@/lib/site';
import { visibleArticles } from '@/lib/articles/content';

/** Every public page in both languages, with its real last change and its photo. No "priority": Google ignores it. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = PAGES.flatMap((href) => {
    const { photo, updated } = pageInfo(href);
    return routing.locales.map((locale) => ({
      url: absoluteUrl(locale, href),
      lastModified: updated,
      alternates: { languages: languageAlternates(href) },
      images: [siteHref(PHOTOS[photo].src)],
    }));
  });
  // Articles (client decision 2026-12-29): the articles page and each approved article, with its date and share image.
  const list = visibleArticles();
  const articles = list.length
    ? [
        { href: '/articles' as AppPathname, date: list[0].published, image: undefined as string | undefined },
        ...list.map((a) => ({
          href: `/articles/${a.id}` as AppPathname,
          date: 'updated' in a ? (a.updated as string) : a.published,
          image: a.id as string | undefined,
        })),
      ].flatMap(({ href, date, image }) =>
        routing.locales.map((locale) => ({
          url: absoluteUrl(locale, href),
          lastModified: date,
          alternates: { languages: languageAlternates(href) },
          ...(image ? { images: [siteHref(`/${locale}/articles/${image}/opengraph-image/share`)] } : {}),
        })),
      )
    : [];
  return [...pages, ...articles];
}
