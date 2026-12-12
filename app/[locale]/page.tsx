import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  ArrowLeftRight,
  ArrowRight,
  ChartColumn,
  Check,
  CircleCheck,
  ExternalLink,
  FileText,
  Mail,
  Receipt,
  Sparkles,
} from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SERVICE_PAGES, type AppLocale } from '@/i18n/routing';
import { absoluteUrl, pageMetadata } from '@/lib/metadata';
import { LINKEDIN_URL, getSiteUrl } from '@/lib/site';
import ProcessSteps, { type Step } from '@/components/ProcessSteps';
import QuoteBlock from '@/components/QuoteBlock';
import FinalCta from '@/components/FinalCta';
import FaqList, { type FaqItem } from '@/components/FaqList';
import HeroIllustration from '@/components/HeroIllustration';
import SectionHeading from '@/components/SectionHeading';
import ServiceCard from '@/components/ServiceCard';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: 'common' });
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    href: '/',
    // Keyword first for search (client decision 2026-12-12); the tagline stays the H1.
    absoluteTitle: `${common('eyebrow')} | ${common('brand')}`,
    description: meta('homeDescription'),
  });
}

/** "Din väg in i AI" / "Your way into AI": the word AI in blue with a short orange line under it (the logo's line). */
function highlightAi(tagline: string) {
  const match = tagline.match(/^(.*)\bAI$/);
  if (!match) return tagline;
  return (
    <>
      {match[1]}
      <span className="relative inline-block text-secondary">
        AI
        <svg viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-2 left-[-12%] h-3 w-[140%]">
          <path d="M3 10 C 35 3, 85 3, 117 8" stroke="var(--color-accent)" strokeWidth="5" strokeLinecap="round" fill="none" />
        </svg>
      </span>
    </>
  );
}

/** Soft round shapes behind the hero, flat brand blue at low strength (no gradients, brand guide 7.1). */
function HeroBackdrop() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1440 760"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <circle cx="1080" cy="400" r="420" fill="var(--color-secondary-light)" opacity="0.14" />
      <circle cx="1360" cy="120" r="240" fill="var(--color-secondary-light)" opacity="0.18" />
      <circle cx="80" cy="720" r="220" fill="var(--color-secondary-light)" opacity="0.1" />
    </svg>
  );
}

/**
 * Structured data for search engines (schema.org), real facts only: name, address of the site, logo,
 * the founder and his LinkedIn, the town from the privacy text, the country served and the languages.
 */
function OrganizationJsonLd({ locale, description, services }: { locale: AppLocale; description: string; services: string[] }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Saliway',
    url: absoluteUrl(locale, '/'),
    logo: new URL('/brand/saliway-icon-180.png', getSiteUrl()).toString(),
    image: new URL('/brand/saliway-logo-white-on-navy.png', getSiteUrl()).toString(),
    description,
    founder: { '@type': 'Person', name: 'Salar Amini', sameAs: [LINKEDIN_URL] },
    address: { '@type': 'PostalAddress', addressLocality: 'Örebro', addressCountry: 'SE' },
    areaServed: { '@type': 'Country', name: 'Sweden' },
    knowsLanguage: ['sv', 'en'],
    makesOffer: services.map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })),
  };
  // JSON in a script tag: escape "<" so no text can close the tag.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

const TASK_ICONS = [Receipt, Mail, ChartColumn, FileText, ArrowLeftRight];

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('home');
  const common = await getTranslations('common');
  const newTab = (await getTranslations('contact'))('form.newTab');
  const services = await getTranslations('services');
  const steps = (await getTranslations('steps')).raw('items') as Step[];
  const serviceItems = services.raw('items') as { title: string; summary: string }[];
  const principles = t.raw('about.principles') as string[];
  const taskItems = t.raw('tasks.items') as { title: string; text: string }[];
  const contact = await getTranslations('contact');
  const faq = contact.raw('faq.items') as FaqItem[];

  return (
    <>
      {/* Hero: the client's mock-up 3 (2026-12-12): badge, one-line title, lead, a blue and a light button,
          and the "messy work in, finished tasks out" illustration. Fills the first screen under the floating header.
          Blue as in the mock-up; the orange sticky bar on mobile hides while this button is visible (brand guide 4.3). */}
      <section className="relative flex min-h-[calc(100svh-68px)] items-center overflow-hidden bg-bg lg:-mt-[92px] lg:min-h-svh lg:pt-[92px]">
        <HeroBackdrop />
        <div className="relative mx-auto grid w-full max-w-site items-center gap-12 px-5 py-12 lg:grid-cols-2 lg:gap-8 lg:px-8 lg:py-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-primary shadow-sm">
              <Sparkles size={16} strokeWidth={2} className="text-accent-hover" aria-hidden />
              {t('hero.badge')}
            </p>
            {/* One line from 1280 px, as in the mock-up; smaller laptops may wrap it. */}
            <h1 className="type-hero mt-6 text-primary lg:text-[3.75rem] xl:text-[4.5rem] xl:whitespace-nowrap">{highlightAi(common('tagline'))}</h1>
            <p className="type-body-lg mt-8 max-w-[44ch]">{t('hero.lead')}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/contact" className="btn-blue" data-cta>
                {t('hero.ctaFree')}
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </Link>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm font-medium text-muted">
              <CircleCheck size={18} strokeWidth={2} className="shrink-0 text-success" aria-hidden />
              {t('hero.note')}
            </p>
          </div>
          <HeroIllustration className="mx-auto w-full max-w-lg lg:max-w-none xl:w-[calc(100%+64px)]" labels={{ hub: t('hero.cubeHub'), engine: t('hero.cubeEngine') }} />
        </div>
      </section>

      {/* How it works: brand guide 9.8, laid out as the client's mock-up "How it works" (2026-12-12):
          centred title, three step cards with pictures, then the free call. */}
      <section id="how-it-works" aria-labelledby="how-title" className="section-soft scroll-mt-16 border-y border-line lg:scroll-mt-24">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <SectionHeading id="how-title" title={t('how.title')} lead={t('how.lead')} />
          <div className="mt-16">
            <ProcessSteps steps={steps} />
          </div>
          <div className="mt-14 flex flex-col items-center gap-4 text-center">
            <div className="flex flex-col items-center gap-x-8 gap-y-3 sm:flex-row">
              <Link href="/contact" className="btn-blue" data-cta>
                {t('hero.ctaFree')}
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </Link>
              <Link href="/how-it-works" className="link inline-flex min-h-11 items-center gap-2">
                {services('readMore')}
                <span className="sr-only">: {t('how.title')}</span>
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </Link>
            </div>
            <p className="flex items-center gap-2 text-sm font-medium text-muted">
              <CircleCheck size={18} strokeWidth={2} className="shrink-0 text-success" aria-hidden />
              {t('hero.note')}
            </p>
          </div>
        </div>
      </section>

      {/* Services summary, laid out as the client's mock-up "Services" (2026-12-12): a picture on a pale panel per card. */}
      <section aria-labelledby="services-title" className="bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <SectionHeading id="services-title" title={t('services.title')} />
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {serviceItems.map((item, i) => (
              <ServiceCard
                key={item.title}
                index={i}
                href={SERVICE_PAGES[i]}
                title={item.title}
                summary={item.summary}
                readMore={services('readMore')}
              />
            ))}
          </ul>
          <div className="mt-10 text-center">
            <Link href="/services" className="link inline-flex min-h-11 items-center gap-2">
              {t('services.more')}
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* Tasks AI can take over (brief 4). Bento grid, layout idea: Jiro "AI Marketing – Kelo".
          A chatbot card can be added here later (brief 10: chatbot is a later phase). */}
      <section aria-labelledby="tasks-title" className="border-y border-line bg-bg">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="tasks-title" className="type-h2 text-primary">
            {t('tasks.title')}
          </h2>
          <p className="type-body-lg mt-4 max-w-[60ch]">{t('tasks.lead')}</p>
          <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-6">
            {taskItems.map((item, i) => {
              const Icon = TASK_ICONS[i];
              const span = i < 2 ? 'lg:col-span-3' : i === 4 ? 'md:col-span-2 lg:col-span-2' : 'lg:col-span-2';
              return (
                <li key={item.title} className={`card reveal ${span}`}>
                  <span className="flex h-12 w-12 items-center justify-center rounded-control bg-bg text-secondary">
                    <Icon size={24} strokeWidth={2} aria-hidden />
                  </span>
                  <h3 className="type-h3 mt-5 text-primary">{item.title}</h3>
                  <p className="mt-2">{item.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <QuoteBlock text={t('quote')} />

      {/* Trust: Saliway as a team ("vi"), the method, and the founder's real photo (brief 7, team voice 2026-12-11). */}
      <section aria-labelledby="about-title" className="bg-white">
        <div className="mx-auto grid max-w-site items-start gap-10 px-5 py-16 md:grid-cols-[1fr_minmax(0,320px)] md:gap-16 lg:px-8 lg:py-24">
          <div>
            <p className="type-eyebrow text-secondary">{t('about.eyebrow')}</p>
            <h2 id="about-title" className="type-h2 mt-3 text-primary">
              {t('about.title')}
            </h2>
            <p className="type-body-lg mt-6 max-w-[60ch]">{t('about.text')}</p>

            <h3 className="type-h3 mt-10 text-primary">{t('about.principlesTitle')}</h3>
            <ul className="mt-4 space-y-3">
              {principles.map((p) => (
                <li key={p} className="flex gap-3">
                  <Check size={22} strokeWidth={2} className="mt-0.5 shrink-0 text-secondary" aria-hidden />
                  <span>{p}</span>
                </li>
              ))}
            </ul>

            <Link href="/about" className="link mt-8 inline-flex min-h-11 items-center gap-2">
              {t('about.more')}
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </Link>
          </div>
          <figure className="md:pt-2">
            <Image
              src="/images/salar-amini.jpg"
              alt={common('founderName')}
              width={1024}
              height={1024}
              sizes="(min-width: 768px) 320px, 280px"
              className="w-full max-w-[280px] rounded-card border border-line md:max-w-[320px]"
            />
            <figcaption className="mt-3 flex flex-col items-start text-muted">
              {t('about.founderCaption')}
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-1">
                {common('linkedin')}
                <span className="sr-only"> {newTab}</span>
                <ExternalLink size={14} strokeWidth={2} aria-hidden />
              </a>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Common questions: answers worries right before the decision. Same approved texts as the contact page. */}
      <section aria-labelledby="faq-title" className="border-t border-line bg-bg">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <h2 id="faq-title" className="type-h2 text-primary">
              {contact('faq.title')}
            </h2>
            <FaqList items={faq} className="mt-8" onWhite={false} />
          </div>
        </div>
      </section>

      <FinalCta />
      <OrganizationJsonLd
        locale={locale}
        description={t('hero.lead')}
        services={serviceItems.map((s) => s.title)}
      />
    </>
  );
}
