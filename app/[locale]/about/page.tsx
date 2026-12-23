import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { LINKEDIN_URL } from '@/lib/site';
import PhotoBand from '@/components/photos/PhotoBand';
import QuoteBlock from '@/components/QuoteBlock';
import FinalCta from '@/components/FinalCta';
import { JsonLd, founderJsonLd, pageGraph } from '@/lib/jsonld';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, href: '/about', absoluteTitle: meta('aboutTitle'), description: meta('aboutDescription') });
}

// "Om oss" speaks as the team (decision 2026-12-11). Order (client decision 2026-12-16, audit V-06: the top of the
// page looked half empty): who we are, the founder, how we work, values.
// Never invent team members, names, roles or a team size (AGENTS.md, Saliway voice).
export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('about');
  const home = await getTranslations('home');
  const common = await getTranslations('common');
  const nav = await getTranslations('nav');
  const meta = await getTranslations('meta');
  const newTab = (await getTranslations('contact'))('form.newTab');
  const intro = t.raw('intro') as string[];
  const values = t.raw('values') as { title: string; text: string }[];
  const founderText = t.raw('founder.text') as string[];
  const principles = home.raw('about.principles') as string[];

  return (
    <>
      {/* A photo of an idea, not of our team or our customers (brief 5, brand guide 7.3). */}
      <PhotoBand photo="vision" priority>
        <h1 className="type-hero">{t('title')}</h1>
        <p className="type-body-lg mt-6 max-w-[36ch]">{intro[0]}</p>
        <p className="mt-4 max-w-[40ch] text-on-dark-muted">{intro[1]}</p>
      </PhotoBand>

      {/* The founder: real photo and real facts only (brief 1) */}
      <section aria-labelledby="founder-title" className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-site items-center gap-10 px-5 py-16 md:grid-cols-[minmax(0,280px)_1fr] md:gap-16 lg:px-8 lg:py-24">
          <Image
            src="/images/salar-amini.jpg"
            alt={common('founderName')}
            width={1024}
            height={1024}
            sizes="(min-width: 768px) 280px, 240px"
            className="w-full max-w-[240px] rounded-card border border-line md:max-w-[280px]"
          />
          <div>
            <p className="type-eyebrow text-secondary">{t('founder.title')}</p>
            <h2 id="founder-title" className="type-h2 mt-3 text-primary">
              {common('founderName')}
            </h2>
            <p className="mt-2 font-medium text-muted">{t('founder.role')}</p>
            {/* Salar's own words (client decision 2026-12-12): "I" for him, "we" for Saliway. */}
            <blockquote className="mt-6 max-w-[60ch] border-l-4 border-secondary pl-5">
              {founderText.map((line) => (
                <p key={line} className="type-body-lg mt-3 first:mt-0">
                  {line}
                </p>
              ))}
            </blockquote>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="link mt-6 inline-flex min-h-11 items-center gap-2">
              {common('linkedinProfile')}
              <span className="sr-only"> {newTab}</span>
              <ExternalLink size={16} strokeWidth={2} aria-hidden />
            </a>
          </div>
        </div>
      </section>

      {/* How we work, in short: our promises and a link to the full steps (client request 2026-12-14: less repetition). */}
      <section aria-labelledby="how-title" className="section-soft border-y border-line">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="how-title" className="type-h2 text-primary">
            {t('howTitle')}
          </h2>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {principles.map((p) => (
              <li key={p} className="card">
                {p}
              </li>
            ))}
          </ul>
          <Link href="/how-it-works" className="link mt-8 inline-flex min-h-11 items-center gap-2">
            {common('ctaSecondary')}
            <ArrowRight size={18} strokeWidth={2} aria-hidden />
          </Link>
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

      <QuoteBlock text={t('quote')} photo="craft" />
      <FinalCta />
      <JsonLd
        data={pageGraph({
          locale,
          href: '/about',
          name: meta('aboutTitle'),
          description: meta('aboutDescription'),
          crumbs: [{ name: nav('about'), href: '/about' }],
          parts: [founderJsonLd(locale, common('founderName'))],
        })}
      />
    </>
  );
}
