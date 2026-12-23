import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, Check, PhoneCall } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SERVICE_PAGES, type AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import QuoteBlock from '@/components/QuoteBlock';
import SectionHeading from '@/components/SectionHeading';
import ServiceArt from '@/components/illustrations/ServiceArt';
import { SERVICE_TINTS } from '@/components/ServiceCard';
import FinalCta from '@/components/FinalCta';
import JobsPromo from '@/components/jobs/JobsPromo';
import { JsonLd, breadcrumbJsonLd } from '@/lib/jsonld';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, href: '/services', title: meta('servicesTitle'), description: meta('servicesDescription') });
}

/** "What you get" is written as short sentences; each one becomes a line with a check. The words stay the same. */
function sentences(text: string) {
  return text.split(/(?<=\.)\s+/).filter(Boolean);
}

type Service = { title: string; summary: string; forWhom: string; gets: string };
type Compare = { option: string; answer: string };

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('services');
  const home = await getTranslations('home');
  const common = await getTranslations('common');
  const nav = await getTranslations('nav');
  const items = t.raw('items') as Service[];
  const prices = t.raw('prices') as { short: string }[];
  const compare = t.raw('compare.items') as Compare[];

  return (
    <>
      {/* Laid out as the client's mock-up "Services" (2026-12-12): centred title, then a card per service
          with a picture on a pale panel. Each card: who it is for, what you get, the next step (brief 6). No prices. */}
      <section className="bg-bg">
        <div className="mx-auto max-w-site px-5 pt-12 pb-16 lg:px-8 lg:pt-20 lg:pb-24">
          <SectionHeading level={1} title={t('title')} lead={t('lead')} />

          {/* The free service for job seekers (client request 2026-12-23). */}
          <JobsPromo className="mt-14" />

          {/* Five services (website design added 2026-12-14, AI chatbot 2026-12-22): 2 columns from tablet width,
              and the fifth card in the middle of the last row. */}
          <ul className="mt-10 grid gap-6 md:grid-cols-4 md:*:col-span-2 md:[&>li:nth-child(5)]:col-start-2">
            {items.map((item, i) => (
              <li key={item.title} id={`service-${i + 1}`} className="card-soft flex scroll-mt-28 flex-col p-3">
                <div className={`rounded-[14px] px-4 py-4 ${SERVICE_TINTS[i]}`}>
                  <ServiceArt index={i} className="mx-auto h-auto w-full max-w-[300px]" />
                </div>
                <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
                  <h2 className="type-h3 text-primary">
                    <Link href={SERVICE_PAGES[i]} className="hover:text-secondary hover:underline">
                      {item.title}
                    </Link>
                  </h2>
                  <p className="mt-2 font-medium text-primary">{item.summary}</p>
                  <p className="mt-3 font-semibold text-secondary">{prices[i].short}</p>
                  <dl className="mt-5 flex-1 space-y-5">
                    <div>
                      <dt className="font-semibold text-primary">{t('forWhomLabel')}</dt>
                      <dd className="mt-1">{item.forWhom}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-primary">{t('getsLabel')}</dt>
                      <dd className="mt-2">
                        <ul className="space-y-2">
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
                  <div className="mt-6 flex flex-wrap items-center gap-x-6 border-t border-line pt-3">
                    <Link href={SERVICE_PAGES[i]} className="link inline-flex min-h-11 items-center gap-2">
                      {t('readMore')}
                      <span className="sr-only">: {item.title}</span>
                      <ArrowRight size={18} strokeWidth={2} aria-hidden />
                    </Link>
                    <Link href="/contact" className="link inline-flex min-h-11 items-center gap-2">
                      {common('ctaPrimary')}
                      <ArrowRight size={18} strokeWidth={2} aria-hidden />
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* The free first call: where every service starts (client brief 12, 2026-12-12). */}
          <div className="card-soft mt-10 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full tint-sky text-secondary">
                <PhoneCall size={24} strokeWidth={2} aria-hidden />
              </span>
              <div>
                <h2 className="type-h3 text-primary">{t('firstCall.title')}</h2>
                <p className="mt-1">{t('firstCall.text')}</p>
              </div>
            </div>
            <Link href="/contact" className="btn-blue shrink-0" data-cta>
              {home('hero.ctaFree')}
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </Link>
          </div>

          <div className="mt-8 text-center">
            <Link href="/how-it-works" className="link inline-flex min-h-11 items-center gap-2">
              {home('how.title')}
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* The options in the customer's mind (brief 9). No competitor names. */}
      <section aria-labelledby="compare-title" className="border-t border-line bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="compare-title" className="type-h2 text-primary">
            {t('compare.title')}
          </h2>
          <p className="type-body-lg mt-4 max-w-[60ch]">{t('compare.lead')}</p>
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {compare.map((c) => (
              <li key={c.option} className="card card-highlight reveal">
                <h3 className="type-h3 text-primary">{c.option}</h3>
                <p className="mt-3">{c.answer}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <QuoteBlock text={t('quote')} />
      <FinalCta />
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: nav('services'), href: '/services' }])} />
    </>
  );
}
