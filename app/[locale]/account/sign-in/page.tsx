import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import AuthPage from '@/components/account/AuthPage';
import type { AppLocale } from '@/i18n/routing';
import { jobsEnabled } from '@/lib/jobs/config';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'account.signIn' });
  return {
    ...pageMetadata({ locale, href: '/account/sign-in', title: t('title'), description: t('metaDescription') }),
    robots: { index: false, follow: false },
  };
}

export default async function SignInPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!jobsEnabled()) notFound();
  return <AuthPage mode="in" locale={locale} />;
}
