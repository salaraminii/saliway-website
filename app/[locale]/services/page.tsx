import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, GraduationCap, Search, Workflow } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import ProcessSteps, { type Step } from '@/components/ProcessSteps';
import QuoteBlock from '@/components/QuoteBlock';
import FinalCta from '@/components/FinalCta';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'services' });
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, href: '/services', title: t('title'), description: meta('servicesDescription') });
}

const ICONS = [Search, Workflow, GraduationCap];

type Service = { title: string; forWhom: string; gets: string };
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

          {/* Each card: who it is for, what you get, the next step (brief 6). No prices. */}
          <ul className="mt-12 grid gap-6 lg:grid-cols-3">
            {items.map((item, i) => {
              const Icon = ICONS[i];
              return (
                <li key={item.title} className="card flex flex-col">
                  <Icon size={28} strokeWidth={2} className="text-secondary" aria-hidden />
                  <h2 className="type-h3 mt-4 text-primary">{item.title}</h2>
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
                  <Link href="/contact" className="link mt-6 inline-flex min-h-11 items-center gap-2">
                    {common('ctaPrimary')}
                    <ArrowRight size={18} strokeWidth={2} aria-hidden />
                  </Link>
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
