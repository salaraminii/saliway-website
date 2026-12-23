import { notFound } from 'next/navigation';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import JobSignup from '@/components/jobs/JobSignup';
import { pickLabels } from '@/components/jobs/labels';
import type { AppLocale } from '@/i18n/routing';
import { jobsEnabled } from '@/lib/jobs/config';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'jobs' });
  return {
    ...pageMetadata({ locale, href: '/jobs', title: t('title'), description: t('metaDescription') }),
    // Test phase: people get the address from us, not from search engines.
    robots: { index: false, follow: false },
  };
}

/** Job matching, sign-up (docs/PROJECT-NOTES.md). Closed in production until JOBS_ENABLED=1. */
export default async function JobsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!jobsEnabled()) notFound();
  const labels = pickLabels((await getMessages()).jobs);

  return (
    <section className="bg-bg">
      <div className="mx-auto max-w-[760px] px-5 pt-12 pb-16 lg:pt-24 lg:pb-24">
        <h1 className="type-display text-primary">{labels.title}</h1>
        <p className="type-body-lg mt-6">{labels.lead}</p>
        <p className="mt-3 mb-10 text-muted">{labels.free}</p>
        <JobSignup labels={labels} locale={locale} />
      </div>
    </section>
  );
}
