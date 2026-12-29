import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SERVICE_PAGES, type AppLocale, type AppPathname } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { JsonLd, articleJsonLd, faqJsonLd, pageGraph } from '@/lib/jsonld';
import { findVisibleArticle, loadArticle, visibleArticles } from '@/lib/articles/content';
import ArticleBody from '@/components/ArticleBody';
import ArticleCard, { articleDate } from '@/components/ArticleCard';
import FaqList from '@/components/FaqList';
import ServiceCard from '@/components/ServiceCard';
import FinalCta from '@/components/FinalCta';

// One article (client decision 2026-12-29): title, short description, Salar as the author, the date and reading time,
// "In this article", the text, the questions, the service it leads to, other articles and the call to action.
// Only approved articles get a page (lib/articles/content.ts); any other address is a 404.

type Props = { params: Promise<{ locale: AppLocale; article: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return visibleArticles().map((a) => ({ article: a.id }));
}

/** The article's own share image (opengraph-image.tsx next to this file). */
function shareImageUrl(locale: AppLocale, id: string) {
  return `/${locale}/articles/${id}/opengraph-image/share`;
}

export async function generateMetadata({ params }: Props) {
  const { locale, article } = await params;
  const meta = findVisibleArticle(article);
  if (!meta) return {};
  const a = loadArticle(meta, locale);
  const common = await getTranslations({ locale, namespace: 'common' });
  return pageMetadata({
    locale,
    href: `/articles/${meta.id}`,
    title: a.title,
    description: a.description,
    article: { published: meta.published, modified: 'updated' in meta ? (meta.updated as string) : undefined, author: common('founderName') },
    image: { url: shareImageUrl(locale, meta.id), width: 1200, height: 630, alt: a.title },
  });
}

export default async function ArticlePage({ params }: Props) {
  const { locale, article } = await params;
  setRequestLocale(locale);
  const meta = findVisibleArticle(article);
  if (!meta) notFound();

  const a = loadArticle(meta, locale);
  const href = `/articles/${meta.id}` as AppPathname;
  const updated = 'updated' in meta ? (meta.updated as string) : undefined;
  const t = await getTranslations('articles');
  const common = await getTranslations('common');
  const about = await getTranslations('about');
  const services = await getTranslations('services');
  const contact = await getTranslations('contact');
  const serviceIndex = SERVICE_PAGES.indexOf(meta.service as (typeof SERVICE_PAGES)[number]);
  const service = (services.raw('items') as { title: string; summary: string }[])[serviceIndex];
  const price = (services.raw('prices') as { short: string }[])[serviceIndex];
  const others = visibleArticles()
    .filter((o) => o.id !== meta.id)
    .slice(0, 3)
    .map((o) => loadArticle(o, locale));
  const dateLine = [
    t('published', { date: articleDate(meta.published, locale) }),
    updated ? t('updated', { date: articleDate(updated, locale) }) : null,
    t('minutes', { minutes: a.minutes }),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      <section className="bg-bg">
        <div className="mx-auto max-w-site px-5 pt-10 pb-12 lg:px-8 lg:pt-16 lg:pb-16">
          <Link href="/articles" className="link inline-flex min-h-11 items-center gap-2">
            <ArrowLeft size={18} strokeWidth={2} aria-hidden />
            {t('back')}
          </Link>
          <div className="mt-6 max-w-[48rem]">
            <h1 className="type-display text-balance text-primary">{a.title}</h1>
            <p className="type-body-lg mt-6">{a.description}</p>
            {/* Author: Salar, the founder (client decision 2026-12-29). The text speaks as "we", as the rest of the site. */}
            <div className="mt-8 flex items-center gap-4">
              <Image
                src="/images/salar-amini.jpg"
                alt=""
                width={1024}
                height={1024}
                sizes="56px"
                className="h-14 w-14 shrink-0 rounded-full border border-line object-cover"
              />
              <div>
                <p className="font-semibold text-primary">
                  <Link href="/about" className="hover:text-secondary hover:underline">
                    {common('founderName')}
                  </Link>
                  <span className="font-normal text-muted">, {about('founder.role')}</span>
                </p>
                <p className="type-small text-muted">{dateLine}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-site gap-10 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16 lg:px-8 lg:py-16">
          {/* "In this article": before the text on small screens, beside it (and sticky) on large screens. */}
          <nav aria-labelledby="toc-title" className="lg:order-2">
            <div className="rounded-card border border-line bg-bg p-5 lg:sticky lg:top-28">
              <h2 id="toc-title" className="type-eyebrow text-muted">
                {t('toc')}
              </h2>
              <ol className="mt-3 space-y-1">
                {a.toc.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="inline-flex min-h-11 items-center text-ink hover:text-secondary hover:underline lg:min-h-9">
                      {item.text}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <article className="max-w-[44rem] lg:order-1">
            <ArticleBody blocks={a.blocks} newTab={contact('form.newTab')} />
            {a.faq.length > 0 && (
              <>
                <h2 id="faq" className="type-h2 mt-14 scroll-mt-28 text-primary">
                  {t('faqTitle')}
                </h2>
                <FaqList items={a.faq} className="mt-6" />
              </>
            )}
          </article>
        </div>
      </section>

      <section className="bg-bg">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-20">
          <h2 className="type-h2 text-primary">{t('related')}</h2>
          {/* ServiceCard is a list item. */}
          <ul className="mt-8 max-w-sm">
            <ServiceCard
              index={serviceIndex}
              href={meta.service as AppPathname}
              title={service.title}
              summary={service.summary}
              price={price.short}
              readMore={services('readMore')}
            />
          </ul>

          {others.length > 0 && (
            <>
              <h2 className="type-h2 mt-16 text-primary">{t('more')}</h2>
              <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {others.map((o) => (
                  <li key={o.meta.id}>
                    <ArticleCard
                      href={`/articles/${o.meta.id}`}
                      title={o.title}
                      description={o.description}
                      meta={`${articleDate(o.meta.published, locale)} · ${t('minutes', { minutes: o.minutes })}`}
                      readMore={t('readMore')}
                      headingLevel={3}
                    />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <FinalCta />
      <JsonLd
        data={pageGraph({
          locale,
          href,
          name: a.title,
          description: a.description,
          crumbs: [
            { name: t('title'), href: '/articles' },
            { name: a.title, href },
          ],
          info: { updated: updated ?? meta.published },
          image: shareImageUrl(locale, meta.id),
          parts: [
            articleJsonLd({ locale, href, title: a.title, description: a.description, published: meta.published, updated, image: shareImageUrl(locale, meta.id) }),
            ...(a.faq.length > 0 ? [faqJsonLd(locale, href, a.faq)] : []),
          ],
        })}
      />
    </>
  );
}
