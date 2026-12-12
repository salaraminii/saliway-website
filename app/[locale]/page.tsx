import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  ArrowLeftRight,
  ArrowRight,
  ChartColumn,
  Check,
  ExternalLink,
  FileText,
  GraduationCap,
  Mail,
  Receipt,
  Search,
  Workflow,
} from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { absoluteUrl, pageMetadata } from '@/lib/metadata';
import { LINKEDIN_URL, getSiteUrl } from '@/lib/site';
import ProcessSteps, { type Step } from '@/components/ProcessSteps';
import QuoteBlock from '@/components/QuoteBlock';
import FinalCta from '@/components/FinalCta';
import FaqList, { type FaqItem } from '@/components/FaqList';
import HeroIllustration from '@/components/HeroIllustration';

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

/** Two short orange strokes above the title, like a small spark (client mock-up). */
function HeroSpark() {
  return (
    <svg viewBox="0 0 40 30" aria-hidden="true" focusable="false" className="absolute -top-7 left-1 h-7 w-9 lg:-top-9 lg:h-9 lg:w-12">
      <path d="M8 26 L4 8" stroke="var(--color-accent)" strokeWidth="4" strokeLinecap="round" />
      <path d="M18 24 L26 6" stroke="var(--color-accent)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Soft round shapes behind the hero, flat brand blue at low strength, and one orange curve (2% orange). */
function HeroBackdrop() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1440 760"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <circle cx="1060" cy="380" r="400" fill="var(--color-secondary-light)" opacity="0.16" />
      <circle cx="1330" cy="150" r="260" fill="var(--color-secondary-light)" opacity="0.2" />
      <path d="M1480 300 C 1400 330, 1330 400, 1270 520" stroke="var(--color-accent)" strokeWidth="24" strokeLinecap="round" fill="none" />
      <path d="M-40 700 C 320 630, 760 690, 1480 620 L1480 800 L-40 800 Z" fill="var(--color-white)" opacity="0.75" />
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

const SERVICE_ICONS = [Search, Workflow, GraduationCap];
const TASK_ICONS = [Receipt, Mail, ChartColumn, FileText, ArrowLeftRight];

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('home');
  const common = await getTranslations('common');
  const newTab = (await getTranslations('contact'))('form.newTab');
  const services = await getTranslations('services');
  const steps = (await getTranslations('steps')).raw('items') as Step[];
  const serviceItems = services.raw('items') as { title: string; gets: string }[];
  const principles = t.raw('about.principles') as string[];
  const taskItems = t.raw('tasks.items') as { title: string; text: string }[];
  const contact = await getTranslations('contact');
  const faq = contact.raw('faq.items') as FaqItem[];

  return (
    <>
      <OrganizationJsonLd
        locale={locale}
        description={t('hero.lead')}
        services={serviceItems.map((s) => s.title)}
      />
      {/* Hero: the client's mock-up (2026-12-12, second version): title, lead and illustration only, filling the
          first screen. No button here: "Book a call" is in the header, and on mobile in the sticky bar. */}
      <section className="relative flex min-h-[calc(100svh-68px)] items-center overflow-hidden bg-bg lg:min-h-[calc(100svh-76px)]">
        <HeroBackdrop />
        <div className="relative mx-auto grid w-full max-w-site items-center gap-10 px-5 py-12 lg:grid-cols-[1fr_1.1fr] lg:gap-6 lg:px-8 lg:py-16">
          <div>
            <h1 className="type-hero relative text-primary">
              <HeroSpark />
              {highlightAi(common('tagline'))}
            </h1>
            <p className="type-body-lg mt-8 max-w-[46ch]">{t('hero.lead')}</p>
          </div>
          <HeroIllustration className="mx-auto w-full max-w-lg lg:max-w-none" />
        </div>
      </section>

      {/* How it works: brand guide 9.8 */}
      <section id="how-it-works" aria-labelledby="how-title" className="border-y border-line bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="how-title" className="type-h2 text-primary">
            {t('how.title')}
          </h2>
          <p className="type-body-lg mt-4 max-w-[60ch]">{t('how.lead')}</p>
          <div className="mt-12">
            <ProcessSteps steps={steps} />
          </div>
        </div>
      </section>

      {/* Services summary */}
      <section aria-labelledby="services-title" className="bg-bg">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="services-title" className="type-h2 text-primary">
            {t('services.title')}
          </h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {serviceItems.map((item, i) => {
              const Icon = SERVICE_ICONS[i];
              return (
                <li key={item.title} className="card reveal">
                  <Icon size={28} strokeWidth={2} className="text-secondary" aria-hidden />
                  <h3 className="type-h3 mt-4 text-primary">{item.title}</h3>
                  <p className="mt-3">{item.gets}</p>
                </li>
              );
            })}
          </ul>
          <Link href="/services" className="link mt-8 inline-flex min-h-11 items-center gap-2">
            {t('services.more')}
            <ArrowRight size={18} strokeWidth={2} aria-hidden />
          </Link>
        </div>
      </section>

      {/* Tasks AI can take over (brief 4). Bento grid, layout idea: Jiro "AI Marketing – Kelo".
          A chatbot card can be added here later (brief 10: chatbot is a later phase). */}
      <section aria-labelledby="tasks-title" className="border-y border-line bg-white">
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
    </>
  );
}
