import { notFound } from 'next/navigation';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import AccountPanel from '@/components/account/AccountPanel';
import { pickLabels } from '@/components/jobs/labels';
import type { AppLocale } from '@/i18n/routing';
import { jobsEnabled } from '@/lib/jobs/config';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'account.panel' });
  return {
    ...pageMetadata({ locale, href: '/account', title: t('title'), description: t('metaDescription') }),
    robots: { index: false, follow: false },
  };
}

/** The account. The page itself holds no data; components/account/AccountPanel.tsx loads it for the signed-in person. */
export default async function AccountPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!jobsEnabled()) notFound();
  const { account, jobs } = await getMessages();
  return <AccountPanel labels={{ ...account.panel, errors: account.errors, jobs: pickLabels(jobs) }} locale={locale} />;
}
