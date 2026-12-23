import { notFound } from 'next/navigation';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import JobPage from '@/components/jobs/JobPage';
import { pickLabels } from '@/components/jobs/labels';
import type { AppLocale } from '@/i18n/routing';
import { jobsEnabled } from '@/lib/jobs/config';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'jobs' });
  return {
    ...pageMetadata({ locale, href: '/jobs/page', title: t('page.title'), description: t('page.metaDescription') }),
    robots: { index: false, follow: false },
  };
}

/** Job matching, the personal page. The page itself holds no data; components/jobs/JobPage.tsx loads it with the code in the link. */
export default async function PersonalJobsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!jobsEnabled()) notFound();
  const labels = pickLabels((await getMessages()).jobs);

  return (
    <section className="bg-bg">
      <div className="mx-auto max-w-[760px] px-5 pt-12 pb-16 lg:pt-24 lg:pb-24">
        <h1 className="type-display mb-4 text-primary">{labels.page.title}</h1>
        <JobPage labels={labels} locale={locale} />
      </div>
    </section>
  );
}
