import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowLeft, ArrowRight, Check, PhoneCall } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SERVICE_PAGES, type AppLocale, type ServicePage } from '@/i18n/routing';
import { absoluteUrl, pageMetadata } from '@/lib/metadata';
import FinalCta from '@/components/FinalCta';
import ServiceArt from '@/components/illustrations/ServiceArt';
import ServiceCard, { SERVICE_TINTS } from '@/components/ServiceCard';

// One page per service (client decision 2026-12-12). All texts are the approved service texts;
// the page only arranges them: summary, who it is for, what you get, the free first call and the other services.

type Props = { params: Promise<{ locale: AppLocale; service: string }> };
type Service = { title: string; summary: string; forWhom: string; gets: string };

/** "What you get" is written as short sentences; each one becomes a line with a check. The words stay the same. */
function sentences(text: string) {
  return text.split(/(?<=\.)\s+/).filter(Boolean);
}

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
  const items = t.raw('items') as Service[];
  const item = items[i];
  const others = SERVICE_PAGES.map((href, j) => ({ href, j })).filter(({ j }) => j !== i);

  return (
    <>
      <section className="bg-bg">
        <div className="mx-auto max-w-site px-5 pt-10 pb-16 lg:px-8 lg:pt-16 lg:pb-24">
          <Link href="/services" className="link inline-flex min-h-11 items-center gap-2">
            <ArrowLeft size={18} strokeWidth={2} aria-hidden />
            {home('services.more')}
          </Link>

          {/* Title and summary next to the service picture (client mock-up "Services", 2026-12-12). */}
          <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
            <div>
              <h1 className="type-display text-primary">{item.title}</h1>
              <p className="type-body-lg mt-6 max-w-[60ch]">{item.summary}</p>
            </div>
            <div className={`card-soft rounded-[20px] border-0 p-5 ${SERVICE_TINTS[i]}`}>
              <ServiceArt index={i} className="mx-auto h-auto w-full max-w-[420px]" />
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <dl className="card-soft space-y-6 p-6 lg:p-8">
              <div>
                <dt className="type-h3 text-primary">{t('forWhomLabel')}</dt>
                <dd className="mt-2">{item.forWhom}</dd>
              </div>
              <div>
                <dt className="type-h3 text-primary">{t('getsLabel')}</dt>
                <dd className="mt-3">
                  <ul className="space-y-2.5">
                    {sentences(item.gets).map((line) => (
                      <li key={line} className="flex gap-2.5">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full tint-sky text-secondary">
                          <Check size={15} strokeWidth={2.5} aria-hidden />
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>

            {/* The free first call: every service starts here. */}
            <div className="card-soft flex flex-col justify-between gap-6 p-6 lg:p-8">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full tint-sky text-secondary">
                  <PhoneCall size={24} strokeWidth={2} aria-hidden />
                </span>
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

          <Link href="/how-it-works" className="link mt-8 inline-flex min-h-11 items-center gap-2">
            {home('how.title')}
            <ArrowRight size={18} strokeWidth={2} aria-hidden />
          </Link>
        </div>
      </section>

      <section aria-labelledby="other-title" className="border-t border-line bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="other-title" className="type-h2 text-primary">
            {t('otherTitle')}
          </h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {others.map(({ href, j }) => (
              <ServiceCard key={href} index={j} href={href} title={items[j].title} summary={items[j].summary} readMore={t('readMore')} />
            ))}
          </ul>
        </div>
      </section>

      <FinalCta />
      <ServiceJsonLd locale={locale} href={SERVICE_PAGES[i]} item={item} />
    </>
  );
}
