import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, Check, PhoneCall } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SERVICE_PAGES, type AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import QuoteBlock from '@/components/QuoteBlock';
import SectionHeading from '@/components/SectionHeading';
import Photo from '@/components/photos/Photo';
import { SERVICE_PHOTOS } from '@/lib/photos';
import FinalCta from '@/components/FinalCta';
import JobsPromo from '@/components/jobs/JobsPromo';
import { JsonLd, pageGraph } from '@/lib/jsonld';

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
  const meta = await getTranslations('meta');
  const items = t.raw('items') as Service[];
  const prices = t.raw('prices') as { short: string }[];
  const compare = t.raw('compare.items') as Compare[];

  return (
    <>
      {/* Centred title (client mock-up "Services", 2026-12-12) and the free service, then one row per service. */}
      <section className="bg-bg">
        <div className="mx-auto max-w-site px-5 pt-12 pb-16 lg:px-8 lg:pt-20 lg:pb-24">
          <SectionHeading level={1} title={t('title')} lead={t('lead')} />

          {/* The free service for job seekers (client request 2026-12-23). */}
          <JobsPromo className="mt-14" />
        </div>
      </section>

      {/* Five services: a photo of the work to the edge of the screen, the text next to it, and the sides change
          from row to row (client request 2026-12-23, instead of cards with drawings). */}
      <ul className="bg-white">
        {items.map((item, i) => (
          <li key={item.title} id={`service-${i + 1}`} className="lively grid scroll-mt-18 border-t border-line md:grid-cols-2">
            <div className={`shot relative aspect-[4/3] bg-primary md:aspect-auto md:min-h-[560px] ${i % 2 ? 'md:order-last' : ''}`}>
              <Photo name={SERVICE_PHOTOS[i]} sizes="(min-width: 768px) 50vw, 100vw" />
            </div>
            <div className={`w-full self-center px-5 py-10 md:px-10 lg:max-w-[600px] lg:px-14 lg:py-16 ${i % 2 ? 'lg:justify-self-end lg:pl-8' : 'lg:pr-8'}`}>
              <h2 className="lively-title type-section text-primary">
                <Link href={SERVICE_PAGES[i]} className="hover:text-secondary">
                  {item.title}
                </Link>
              </h2>
              <p className="type-body-lg mt-4">{item.summary}</p>
              <p className="mt-3 text-lg font-bold text-primary">{prices[i].short}</p>
              <dl className="mt-7 space-y-5 border-t border-line pt-6">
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
                          <Check size={20} strokeWidth={2.5} className="mt-1 shrink-0 text-secondary" aria-hidden />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap items-center gap-x-6">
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

      <section className="border-t border-line bg-bg">
        <div className="mx-auto max-w-site px-5 pt-6 pb-14 lg:px-8 lg:pb-20">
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

      <QuoteBlock text={t('quote')} photo="papers" />
      <FinalCta />
      <JsonLd data={pageGraph({ locale, href: '/services', name: meta('servicesTitle'), description: meta('servicesDescription'), crumbs: [{ name: nav('services'), href: '/services' }] })} />
    </>
  );
}
