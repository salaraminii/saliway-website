import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

// The 404 title follows the language of the path: /en/... is English, /sv/... is Swedish.
// Next.js reads the metadata of the nearest not-found file and gives it the [locale] param.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale, namespace: 'notFound' });
  // Replaces the layout's "index, follow", so the page does not say both "noindex" and "index" (audit 2026-12-15, SEO-01).
  return { title: t('title'), robots: { index: false, follow: true } };
}

export default async function LocaleNotFound() {
  const t = await getTranslations('notFound');
  return (
    <section className="bg-bg">
      <div className="mx-auto max-w-site px-5 py-24 lg:px-8">
        <h1 className="type-h2 text-primary">{t('title')}</h1>
        <p className="mt-4">{t('text')}</p>
        <Link href="/" className="link mt-6 inline-flex min-h-11 items-center">
          {t('home')}
        </Link>
      </div>
    </section>
  );
}
