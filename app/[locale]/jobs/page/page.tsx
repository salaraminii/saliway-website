import { notFound } from 'next/navigation';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import LinkEntry from '@/components/account/LinkEntry';
import type { AppLocale } from '@/i18n/routing';
import { jobsEnabled } from '@/lib/jobs/config';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'account' });
  return {
    ...pageMetadata({ locale, href: '/jobs/page', title: t('link.title'), description: t('link.text') }),
    robots: { index: false, follow: false },
  };
}

/** The personal link in the emails leads here. It signs the person in and goes on to the account. */
export default async function PersonalLinkPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!jobsEnabled()) notFound();
  const { account, jobs } = await getMessages();

  return (
    <section className="bg-white">
      <div className="mx-auto min-h-[60svh] max-w-site px-5 py-16 lg:px-8 lg:py-24">
        <LinkEntry labels={{ ...account.link, signIn: account.nav.signIn, unavailable: jobs.errors.unavailable }} />
      </div>
    </section>
  );
}
