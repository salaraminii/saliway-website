import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, GraduationCap, PhoneCall, Search, Workflow } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SERVICE_PAGES, type AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import ProcessSteps, { type Step } from '@/components/ProcessSteps';
import QuoteBlock from '@/components/QuoteBlock';
import FinalCta from '@/components/FinalCta';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, href: '/services', title: meta('servicesTitle'), description: meta('servicesDescription') });
}

const ICONS = [Search, Workflow, GraduationCap];

type Service = { title: string; summary: string; forWhom: string; gets: string };
type Compare = { option: string; answer: string };

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('services');
  const home = await getTranslations('home');
  const common = await getTranslations('common');
  const steps = (await getTranslations('steps')).raw('items') as Step[];
  const items = t.raw('items') as Service[];
  const compare = t.raw('compare.items') as Compare[];

  return (
    <>
      <section className="bg-bg">
        <div className="mx-auto max-w-site px-5 pt-12 pb-16 lg:px-8 lg:pt-24 lg:pb-24">
          <h1 className="type-display text-primary">{t('title')}</h1>
          <p className="type-body-lg mt-6 max-w-[60ch]">{t('lead')}</p>

          {/* The free first call: where every service starts (client brief 12, 2026-12-12). */}
          <div className="card card-highlight mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <PhoneCall size={28} strokeWidth={2} className="mt-1 shrink-0 text-secondary" aria-hidden />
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

          {/* Each card: who it is for, what you get, the next step (brief 6). No prices. */}
          <ul className="mt-12 grid gap-6 lg:grid-cols-3">
            {items.map((item, i) => {
              const Icon = ICONS[i];
              return (
                <li key={item.title} id={`service-${i + 1}`} className="card flex scroll-mt-28 flex-col">
                  <Icon size={28} strokeWidth={2} className="text-secondary" aria-hidden />
                  <h2 className="type-h3 mt-4 text-primary">
                    <Link href={SERVICE_PAGES[i]} className="hover:text-secondary hover:underline">
                      {item.title}
                    </Link>
                  </h2>
                  <p className="mt-2 font-medium text-primary">{item.summary}</p>
                  <dl className="mt-4 flex-1 space-y-4">
                    <div>
                      <dt className="font-semibold text-primary">{t('forWhomLabel')}</dt>
                      <dd className="mt-1">{item.forWhom}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-primary">{t('getsLabel')}</dt>
                      <dd className="mt-1">{item.gets}</dd>
                    </div>
                  </dl>
                  <div className="mt-6 flex flex-wrap gap-x-6">
                    <Link href={SERVICE_PAGES[i]} className="link inline-flex min-h-11 items-center gap-2">
                      {t('readMore')}
                      <span className="sr-only">: {item.title}</span>
                      <ArrowRight size={18} strokeWidth={2} aria-hidden />
                    </Link>
                    <Link href="/contact" className="link inline-flex min-h-11 items-center gap-2">
                      {common('ctaPrimary')}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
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

      {/* The options in the customer's mind (brief 9). No competitor names. */}
      <section aria-labelledby="compare-title" className="bg-bg">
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
    </>
  );
}
