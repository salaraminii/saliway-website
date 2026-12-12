import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowLeft, ArrowRight, GraduationCap, PhoneCall, Search, Workflow } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SERVICE_PAGES, type AppLocale, type ServicePage } from '@/i18n/routing';
import { absoluteUrl, pageMetadata } from '@/lib/metadata';
import ProcessSteps, { type Step } from '@/components/ProcessSteps';
import FaqList, { type FaqItem } from '@/components/FaqList';
import FinalCta from '@/components/FinalCta';

// One page per service (client decision 2026-12-12). All texts are the approved service texts;
// the page only arranges them: summary, who it is for, what you get, how we work and common questions.

type Props = { params: Promise<{ locale: AppLocale; service: string }> };
type Service = { title: string; summary: string; forWhom: string; gets: string };

const ICONS = [Search, Workflow, GraduationCap];

// Only the three services exist; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_PAGES.map((href) => ({ service: href.split('/')[2] }));
}

/** Index of the service in services.items, or -1. */
function indexOf(service: string) {
  return SERVICE_PAGES.findIndex((href) => href === `/services/${service}`);
}

export async function generateMetadata({ params }: Props) {
  const { locale, service } = await params;
  const i = indexOf(service);
  const t = await getTranslations({ locale, namespace: 'services' });
  const item = (t.raw('items') as Service[])[i];
  return pageMetadata({ locale, href: SERVICE_PAGES[i], title: item.title, description: item.summary });
}

/** schema.org Service, real facts only: name, description, provider and the country served. */
function ServiceJsonLd({ locale, href, item }: { locale: AppLocale; href: ServicePage; item: Service }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: item.title,
    description: item.summary,
    url: absoluteUrl(locale, href),
    provider: { '@type': 'ProfessionalService', name: 'Saliway', url: absoluteUrl(locale, '/') },
    areaServed: { '@type': 'Country', name: 'Sweden' },
  };
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
  );
}

export default async function ServicePageView({ params }: Props) {
  const { locale, service } = await params;
  setRequestLocale(locale);

  const i = indexOf(service);
  const t = await getTranslations('services');
  const home = await getTranslations('home');
  const contact = await getTranslations('contact');
  const items = t.raw('items') as Service[];
  const item = items[i];
  const steps = (await getTranslations('steps')).raw('items') as Step[];
  const faq = contact.raw('faq.items') as FaqItem[];
  const Icon = ICONS[i];
  const others = SERVICE_PAGES.map((href, j) => ({ href, j })).filter(({ j }) => j !== i);

  return (
    <>
      <ServiceJsonLd locale={locale} href={SERVICE_PAGES[i]} item={item} />

      <section className="bg-bg">
        <div className="mx-auto max-w-site px-5 pt-10 pb-16 lg:px-8 lg:pt-16 lg:pb-24">
          <Link href="/services" className="link inline-flex min-h-11 items-center gap-2">
            <ArrowLeft size={18} strokeWidth={2} aria-hidden />
            {home('services.more')}
          </Link>

          <div className="mt-6 flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-control bg-white text-secondary shadow-sm">
              <Icon size={28} strokeWidth={2} aria-hidden />
            </span>
            <h1 className="type-display text-primary">{item.title}</h1>
          </div>
          <p className="type-body-lg mt-6 max-w-[60ch]">{item.summary}</p>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <dl className="card space-y-6">
              <div>
                <dt className="type-h3 text-primary">{t('forWhomLabel')}</dt>
                <dd className="mt-2">{item.forWhom}</dd>
              </div>
              <div>
                <dt className="type-h3 text-primary">{t('getsLabel')}</dt>
                <dd className="mt-2">{item.gets}</dd>
              </div>
            </dl>

            {/* The free first call: every service starts here. */}
            <div className="card card-highlight flex flex-col justify-between gap-6">
              <div className="flex items-start gap-4">
                <PhoneCall size={28} strokeWidth={2} className="mt-1 shrink-0 text-secondary" aria-hidden />
                <div>
                  <h2 className="type-h3 text-primary">{t('firstCall.title')}</h2>
                  <p className="mt-1">{t('firstCall.text')}</p>
                </div>
              </div>
              <Link href="/contact" className="btn-blue self-start" data-cta>
                {home('hero.ctaFree')}
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-title" className="border-y border-line bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="how-title" className="type-h2 text-primary">
            {home('how.title')}
          </h2>
          <p className="type-body-lg mt-4 max-w-[60ch]">{home('how.lead')}</p>
          <div className="mt-12">
            <ProcessSteps steps={steps} />
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="bg-bg">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <h2 id="faq-title" className="type-h2 text-primary">
              {contact('faq.title')}
            </h2>
            <FaqList items={faq} className="mt-8" onWhite={false} />
          </div>
        </div>
      </section>

      <section aria-labelledby="other-title" className="border-t border-line bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="other-title" className="type-h2 text-primary">
            {t('otherTitle')}
          </h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {others.map(({ href, j }) => {
              const OtherIcon = ICONS[j];
              return (
                <li key={href} className="card relative">
                  <OtherIcon size={28} strokeWidth={2} className="text-secondary" aria-hidden />
                  <h3 className="type-h3 mt-4 text-primary">
                    <Link href={href} className="after:absolute after:inset-0 hover:text-secondary">
                      {items[j].title}
                    </Link>
                  </h3>
                  <p className="mt-2">{items[j].summary}</p>
                  <span className="link mt-4 inline-flex items-center gap-2" aria-hidden>
                    {t('readMore')}
                    <ArrowRight size={18} strokeWidth={2} />
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
