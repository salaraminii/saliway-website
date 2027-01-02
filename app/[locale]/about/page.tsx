import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import PhotoBand from '@/components/photos/PhotoBand';
import QuoteBlock from '@/components/QuoteBlock';
import FinalCta from '@/components/FinalCta';
import { JsonLd, pageGraph } from '@/lib/jsonld';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, href: '/about', absoluteTitle: meta('aboutTitle'), description: meta('aboutDescription') });
}

// "Om oss" speaks as the team (decision 2026-12-11). Order (client decision 2026-12-16, audit V-06: the top of the
// page looked half empty): who we are with our values, how we work. One brand, no founder (client decision 2027-01-02).
// Never invent team members, names, roles or a team size (AGENTS.md, Saliway voice).
export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('about');
  const home = await getTranslations('home');
  const common = await getTranslations('common');
  const nav = await getTranslations('nav');
  const meta = await getTranslations('meta');
  const intro = t.raw('intro') as string[];
  const values = t.raw('values') as { title: string; text: string }[];
  const whoText = t.raw('who.text') as string[];
  const principles = home.raw('about.principles') as string[];

  return (
    <>
      {/* A photo of an idea, not of our team or our customers (brief 5, brand guide 7.3). */}
      <PhotoBand photo="vision" priority>
        <h1 className="type-hero">{t('title')}</h1>
        <p className="type-body-lg mt-6 max-w-[36ch]">{intro[0]}</p>
        <p className="mt-4 max-w-[40ch] text-on-dark-muted">{intro[1]}</p>
      </PhotoBand>

      {/* Saliway as a brand (client text 2027-01-02). The values are from the brand guide, 1.4. */}
      <section aria-labelledby="who-title" className="border-t border-line bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="who-title" className="type-h2 text-primary">
            {t('who.title')}
          </h2>
          <div className="mt-6 max-w-[60ch] space-y-4">
            {whoText.map((line) => (
              <p key={line} className="type-body-lg">
                {line}
              </p>
            ))}
          </div>
          <h3 className="type-h3 mt-12 text-primary">{t('valuesTitle')}</h3>
          <dl className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v) => (
              <div key={v.title} className="border-t-4 border-accent pt-3">
                <dt className="font-semibold text-primary">{v.title}</dt>
                <dd className="mt-1">{v.text}</dd>
              </div>
            ))}
          </dl>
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

      <QuoteBlock text={t('quote')} photo="craft" />
      <FinalCta />
      <JsonLd
        data={pageGraph({
          locale,
          href: '/about',
          name: meta('aboutTitle'),
          description: meta('aboutDescription'),
          crumbs: [{ name: nav('about'), href: '/about' }],
        })}
      />
    </>
  );
}
