import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { JsonLd, pageGraph } from '@/lib/jsonld';
import { loadArticle, visibleArticles } from '@/lib/articles/content';
import SectionHeading from '@/components/SectionHeading';
import ArticleCard, { articleDate } from '@/components/ArticleCard';
import FinalCta from '@/components/FinalCta';

// The articles page (client decision 2026-12-29): newest article first. It exists only when at least one approved
// article exists; until then the address is a 404 and the page is not in the menu or the sitemap.

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'articles' });
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, href: '/articles', title: meta('articlesTitle'), description: t('metaDescription') });
}

export default async function ArticlesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const list = visibleArticles();
  if (!list.length) notFound();

  const t = await getTranslations('articles');
  const meta = await getTranslations('meta');
  const articles = list.map((meta) => loadArticle(meta, locale));

  return (
    <>
      <section className="bg-bg">
        <div className="mx-auto max-w-site px-5 pt-12 pb-16 lg:px-8 lg:pt-20 lg:pb-24">
          <SectionHeading level={1} title={t('title')} lead={t('lead')} />
          {/* Centred, so one or two articles do not sit alone on the left. */}
          <ul className="mt-14 flex flex-wrap justify-center gap-6">
            {articles.map((a) => (
              <li key={a.meta.id} className="w-full md:w-[calc(50%-12px)] lg:w-[calc((100%-48px)/3)]">
                <ArticleCard
                  href={`/articles/${a.meta.id}`}
                  title={a.title}
                  description={a.description}
                  meta={`${articleDate(a.meta.published, locale)} · ${t('minutes', { minutes: a.minutes })}`}
                  readMore={t('readMore')}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <FinalCta />
      <JsonLd
        data={pageGraph({
          locale,
          href: '/articles',
          name: meta('articlesTitle'),
          description: t('metaDescription'),
          crumbs: [{ name: t('title'), href: '/articles' }],
          // The page changes when a new article comes: the newest article's date.
          info: { updated: list[0].published, type: 'CollectionPage' },
        })}
      />
    </>
  );
}
