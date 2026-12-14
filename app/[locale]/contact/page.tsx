import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import type { AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { LINKEDIN_URL, TELEGRAM_URL } from '@/lib/site';
import ContactForm, { type ContactFormLabels } from '@/components/ContactForm';
import FaqList, { type FaqItem } from '@/components/FaqList';
import { JsonLd, faqJsonLd } from '@/lib/jsonld';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, href: '/contact', title: meta('contactTitle'), description: meta('contactDescription') });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('contact');
  const faq = t.raw('faq.items') as FaqItem[];
  const labels: ContactFormLabels = (await getMessages()).contact.form;

  return (
    <section className="bg-bg">
      <div className="mx-auto grid max-w-site gap-12 px-5 pt-12 pb-16 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-12 lg:px-8 lg:pt-24 lg:pb-24">
        <div>
          <h1 className="type-display text-primary">{t('title')}</h1>
          <p className="type-body-lg mt-6 max-w-[52ch]">{t('lead')}</p>
          <p className="mt-4 max-w-[52ch]">{t('firstCall')}</p>
          <p className="mt-4 max-w-[52ch]">
            {t.rich('telegram', {
              link: (chunks) => (
                <a href={TELEGRAM_URL} className="link">
                  {chunks}
                </a>
              ),
            })}
          </p>
        </div>

        {/* Form first on mobile, right column on desktop */}
        <div className="card p-6 md:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <ContactForm labels={labels} locale={locale} linkedinUrl={LINKEDIN_URL} />
        </div>

        {/* Questions next to the form (layout idea: Jiro "Contact Us 02 – Orbit"). */}
        <div className="card self-start p-6 md:p-8 lg:col-start-1">
          <h2 className="type-h3 text-primary">{t('faq.title')}</h2>
          <FaqList items={faq} className="mt-6" />
        </div>
      </div>
      <JsonLd data={faqJsonLd(faq)} />
    </section>
  );
}
