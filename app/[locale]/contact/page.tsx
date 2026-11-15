import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import type { AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { LINKEDIN_URL } from '@/lib/site';
import ContactForm, { type ContactFormLabels } from '@/components/ContactForm';
import ProcessSteps, { type Step } from '@/components/ProcessSteps';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'nav' });
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, href: '/contact', title: t('contact'), description: meta('contactDescription') });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('contact');
  const home = await getTranslations('home');
  const steps = (await getTranslations('steps')).raw('items') as Step[];
  const labels: ContactFormLabels = (await getMessages()).contact.form;

  return (
    <section className="bg-bg">
      <div className="mx-auto grid max-w-site gap-12 px-5 pt-12 pb-16 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:pt-24 lg:pb-24">
        <div>
          <h1 className="type-display text-primary">{t('title')}</h1>
          <p className="type-body-lg mt-6 max-w-[52ch]">{t('lead')}</p>
        </div>

        {/* Form first on mobile, right column on desktop */}
        <div className="card p-6 md:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <ContactForm labels={labels} locale={locale} linkedinUrl={LINKEDIN_URL} />
        </div>

        <div className="lg:col-start-1">
          <h2 className="type-h3 text-primary">{home('how.title')}</h2>
          <div className="mt-8">
            <ProcessSteps steps={steps} vertical />
          </div>
        </div>
      </div>
    </section>
  );
}
