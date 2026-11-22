import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import type { AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { LINKEDIN_URL } from '@/lib/site';
import ContactForm, { type ContactFormLabels } from '@/components/ContactForm';
import { Plus } from 'lucide-react';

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
  const faq = t.raw('faq.items') as { q: string; a: string }[];
  const labels: ContactFormLabels = (await getMessages()).contact.form;

  return (
    <section className="bg-bg">
      <div className="mx-auto grid max-w-site gap-12 px-5 pt-12 pb-16 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-12 lg:px-8 lg:pt-24 lg:pb-24">
        <div>
          <h1 className="type-display text-primary">{t('title')}</h1>
          <p className="type-body-lg mt-6 max-w-[52ch]">{t('lead')}</p>
        </div>

        {/* Form first on mobile, right column on desktop */}
        <div className="card p-6 md:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <ContactForm labels={labels} locale={locale} linkedinUrl={LINKEDIN_URL} />
        </div>

        {/* Questions next to the form (layout idea: Jiro "Contact Us 02 – Orbit").
            Native <details>: works with keyboard and screen readers, no JavaScript. */}
        <div className="card self-start p-6 md:p-8 lg:col-start-1">
          <h2 className="type-h3 text-primary">{t('faq.title')}</h2>
          <ul className="mt-6 space-y-3">
            {faq.map((item) => (
              <li key={item.q}>
                <details className="group rounded-control bg-bg">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 font-medium text-primary [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <Plus
                      size={20}
                      strokeWidth={2}
                      aria-hidden
                      className="shrink-0 text-secondary transition-transform group-open:rotate-45"
                    />
                  </summary>
                  <p className="px-4 pb-4">{item.a}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
