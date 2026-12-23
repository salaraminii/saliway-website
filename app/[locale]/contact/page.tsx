import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import type { AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { CalendarDays, Clock, ExternalLink, Mail, MapPin } from 'lucide-react';
import { BOOKING_URL, CONTACT_EMAIL, LINKEDIN_URL, TELEGRAM_URL } from '@/lib/site';
import ContactForm, { type ContactFormLabels } from '@/components/ContactForm';
import FaqList, { type FaqItem } from '@/components/FaqList';
import Photo from '@/components/photos/Photo';
import { JsonLd, faqJsonLd, pageGraph } from '@/lib/jsonld';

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
  const nav = await getTranslations('nav');
  const meta = await getTranslations('meta');
  const labels: ContactFormLabels = (await getMessages()).contact.form;

  return (
    <section className="bg-bg">
      {/* Phones (audit 2026-12-15, UX-01): intro, then the booking calendar and the form, then the contact details
          and the questions, so the quickest way to book is on the first screen. Desktop: the same two columns as before. */}
      <div className="mx-auto grid max-w-site gap-12 px-5 pt-12 pb-16 lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr] lg:gap-x-16 lg:gap-y-0 lg:px-8 lg:pt-24 lg:pb-24">
        <div className="lg:col-start-1 lg:row-start-1">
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
          {/* Not on phones: there the booking comes first (audit 2026-12-15, UX-01). */}
          <div className="lively mt-8 hidden lg:block">
            <div className="shot relative aspect-[16/9] rounded-card bg-primary">
              <Photo name="talk" sizes="540px" />
            </div>
          </div>
        </div>

        {/* Booking and form right after the intro on mobile, right column on desktop */}
        <div className="card p-6 md:p-8 lg:col-start-2 lg:row-span-3 lg:row-start-1">
          {/* Booking calendar first, the form second (client decision 2026-12-14). Shown once the calendar link exists.
              A plain link that opens the calendar in a new tab: no third-party script on this site. */}
          {BOOKING_URL && (
            <>
            <div className="mb-8 border-b border-line pb-8">
              <h2 className="type-h3 flex items-center gap-3 text-primary">
                <CalendarDays size={24} strokeWidth={2} className="shrink-0 text-secondary" aria-hidden />
                {t('booking.title')}
              </h2>
              <p className="mt-2">{t('booking.text')}</p>
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5">
                {t('booking.button')}
                <span className="sr-only"> {labels.newTab}</span>
                <ExternalLink size={18} strokeWidth={2} aria-hidden />
              </a>
            </div>
            <h2 className="type-h3 mb-6 text-primary">{t('formTitle')}</h2>
            </>
          )}
          <ContactForm labels={labels} locale={locale} linkedinUrl={LINKEDIN_URL} replyNote={t('info.reply')} />
        </div>

        {/* Contact details (client request 2026-12-14): email, town and reply time. */}
        <div className="lg:col-start-1 lg:row-start-2 lg:mt-8">
          <h2 className="type-h3 text-primary">{t('info.title')}</h2>
          <ul className="mt-4 space-y-3">
            {CONTACT_EMAIL && (
              <li className="flex items-center gap-3">
                <Mail size={20} strokeWidth={2} className="shrink-0 text-secondary" aria-hidden />
                <span className="sr-only">{labels.email}: </span>
                <a href={`mailto:${CONTACT_EMAIL}`} className="link inline-flex min-h-11 items-center break-all">
                  {CONTACT_EMAIL}
                </a>
              </li>
            )}
            <li className="flex items-center gap-3">
              <MapPin size={20} strokeWidth={2} className="shrink-0 text-secondary" aria-hidden />
              {t('info.location')}
            </li>
            <li className="flex items-center gap-3">
              <Clock size={20} strokeWidth={2} className="shrink-0 text-secondary" aria-hidden />
              {t('info.reply')}
            </li>
          </ul>
        </div>

        {/* Questions next to the form (layout idea: Jiro "Contact Us 02 – Orbit"). */}
        <div className="card self-start p-6 md:p-8 lg:col-start-1 lg:row-start-3 lg:mt-12">
          <h2 className="type-h3 text-primary">{t('faq.title')}</h2>
          <FaqList items={faq} className="mt-6" />
        </div>
      </div>
      <JsonLd
        data={pageGraph({
          locale,
          href: '/contact',
          name: meta('contactTitle'),
          description: meta('contactDescription'),
          crumbs: [{ name: nav('contact'), href: '/contact' }],
          parts: [faqJsonLd(locale, '/contact', faq)],
        })}
      />
    </section>
  );
}
