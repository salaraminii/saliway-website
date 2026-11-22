import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ExternalLink } from 'lucide-react';
import type { AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { LINKEDIN_URL } from '@/lib/site';
import QuoteBlock from '@/components/QuoteBlock';
import FinalCta from '@/components/FinalCta';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, href: '/about', title: t('title'), description: meta('aboutDescription') });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('about');
  const common = await getTranslations('common');
  const intro = t.raw('intro') as string[];
  const background = t.raw('background') as string[];
  const values = t.raw('values') as { title: string; text: string }[];

  return (
    <>
      <section className="bg-bg">
        <div className="mx-auto grid max-w-site items-start gap-10 px-5 pt-12 pb-16 md:grid-cols-[1fr_minmax(0,360px)] md:gap-16 lg:px-8 lg:pt-24 lg:pb-24">
          <div className="md:order-2">
            <Image
              src="/images/salar-amini.jpg"
              alt={t('photoAlt')}
              width={1024}
              height={1024}
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 768px) 360px, 280px"
              className="w-full max-w-[280px] rounded-card border border-line md:max-w-[360px]"
            />
          </div>
          <div className="md:order-1">
            <h1 className="type-display text-primary">{t('title')}</h1>
            <p className="type-body-lg mt-6 max-w-[60ch]">{intro[0]}</p>
            <p className="mt-4 max-w-[60ch]">{intro[1]}</p>
            <a href={LINKEDIN_URL} className="link mt-6 inline-flex min-h-11 items-center gap-2">
              {common('linkedinProfile')}
              <ExternalLink size={16} strokeWidth={2} aria-hidden />
            </a>
          </div>
        </div>
      </section>

      {/* Real background (brief 1). Dots joined by a line, ending in one orange dot (brand guide 7.4). */}
      <section aria-labelledby="background-title" className="border-y border-line bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="background-title" className="type-h2 text-primary">
            {t('backgroundTitle')}
          </h2>
          <ul className="mt-10 max-w-[68ch]">
            {background.map((item, i) => {
              const last = i === background.length - 1;
              return (
                <li key={item} className="relative flex gap-5 pb-8 last:pb-0">
                  {!last && <span aria-hidden className="absolute top-5 bottom-0 left-[7px] w-0.5 bg-secondary" />}
                  <span
                    aria-hidden
                    className={`relative mt-1.5 h-4 w-4 shrink-0 rounded-full ${last ? 'bg-accent' : 'bg-secondary'}`}
                  />
                  <p>{item}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Values: brand guide 1.4, value cards with orange top bar (9.4) */}
      <section aria-labelledby="values-title" className="bg-bg">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="values-title" className="type-h2 text-primary">
            {t('valuesTitle')}
          </h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v) => (
              <li key={v.title} className="card card-value reveal">
                <h3 className="type-h3 text-primary">{v.title}</h3>
                <p className="mt-2">{v.text}</p>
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
