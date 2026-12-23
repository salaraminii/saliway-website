import Image from 'next/image';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import {
  ArrowLeftRight,
  ArrowRight,
  ChartColumn,
  Check,
  CircleCheck,
  ExternalLink,
  FileText,
  GraduationCap,
  Lightbulb,
  Mail,
  Receipt,
  Settings,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SERVICE_PAGES, type AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { LINKEDIN_URL } from '@/lib/site';
import { JsonLd, faqJsonLd, organizationJsonLd } from '@/lib/jsonld';
import ProcessSteps, { type Step } from '@/components/ProcessSteps';
import QuoteBlock from '@/components/QuoteBlock';
import FinalCta from '@/components/FinalCta';
import JobsPromo from '@/components/jobs/JobsPromo';
import { jobsEnabled } from '@/lib/jobs/config';
import FaqList, { type FaqItem } from '@/components/FaqList';
import HeroIllustration, { type HeroFlowLabels } from '@/components/HeroIllustration';
import SectionHeading from '@/components/SectionHeading';
import ServiceCard from '@/components/ServiceCard';
import WorkGrid, { type WorkTexts } from '@/components/WorkGrid';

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
      <circle cx="1030" cy="330" r="470" fill="var(--color-secondary-light)" opacity="0.13" />
      <circle cx="1390" cy="60" r="260" fill="var(--color-secondary-light)" opacity="0.16" />
      <circle cx="40" cy="760" r="260" fill="var(--color-secondary-light)" opacity="0.1" />
      <circle cx="1420" cy="780" r="200" fill="var(--color-secondary-light)" opacity="0.12" />
    </svg>
  );
}

const TASK_ICONS = [Receipt, Mail, ChartColumn, FileText, ArrowLeftRight];

/** The three hero cards (layout: mock-up 2026-12-14) are the three AI services in the order of the method, with
    the same names and summaries as the service pages (client decision 2026-12-16, audit C-01). Website design,
    the fourth service, is in the menu, in "Our work" and in the services section further down. */
const HERO_CARD_ICONS = [Lightbulb, Settings, GraduationCap];
const HERO_CARD_LINKS = SERVICE_PAGES.slice(0, 3);

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('home');
  const common = await getTranslations('common');
  const newTab = (await getTranslations('contact'))('form.newTab');
  const services = await getTranslations('services');
  const steps = (await getTranslations('steps')).raw('items') as Step[];
  const serviceItems = services.raw('items') as { title: string; summary: string }[];
  const servicePrices = services.raw('prices') as { short: string }[];
  const principles = t.raw('about.principles') as string[];
  const taskItems = t.raw('tasks.items') as { title: string; text: string; benefit: string }[];
  const messages = await getMessages();
  const work: WorkTexts = messages.home.work;
  const heroFlow: HeroFlowLabels = messages.home.hero.flow;
  const heroCards = serviceItems.slice(0, 3);
  const contact = await getTranslations('contact');
  const faq = contact.raw('faq.items') as FaqItem[];

  return (
    <>
      {/* Hero: the client's mock-up of 2026-12-14 ("exactly like this, keep only the logo"): badge, one-line title,
          lead, one blue button, a short note, the flow picture, and three cards that lead to the services.
          Fills the first screen under the floating header on desktop. The orange sticky bar on mobile hides while
          this button is visible (brand guide 4.3). On tall screens the height stops at 56rem, the size that looks
          right on a 900 px screen, so there is no big empty band above and below (audit 2026-12-15, V-07). */}
      <section className="relative overflow-hidden bg-bg lg:-mt-[92px] lg:flex lg:min-h-[min(100svh,56rem)] lg:flex-col lg:pt-[92px]">
        <HeroBackdrop />
        <div className="relative mx-auto flex w-full max-w-site flex-1 flex-col justify-center px-5 pt-10 pb-14 lg:px-8 lg:pt-8 lg:pb-12">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold tracking-wide text-primary uppercase shadow-sm">
                <Sparkles size={16} strokeWidth={2} className="text-accent-hover" aria-hidden />
                {t('hero.badge')}
              </p>
              <h1 className="type-hero mt-6 text-primary lg:text-[3.6rem] xl:text-[4.25rem] xl:whitespace-nowrap">{highlightAi(common('tagline'))}</h1>
              <p className="type-body-lg mt-7 max-w-[44ch]">{t('hero.lead')}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/contact" className="btn-blue" data-cta>
                  {t('hero.ctaFree')}
                  <ArrowRight size={18} strokeWidth={2} aria-hidden />
                </Link>
              </div>
              {/* Body text color, not muted gray: at least 4.5:1 on the light background (client request 2026-12-14). */}
              <p className="mt-5 flex items-center gap-2 text-sm font-medium text-ink">
                <CircleCheck size={18} strokeWidth={2} className="shrink-0 text-success" aria-hidden />
                {t('hero.note')}
              </p>
            </div>
            <HeroIllustration className="w-full" labels={heroFlow} />
          </div>

          {/* Three cards under the hero, as in the mock-up. Each one leads to the matching service page. */}
          <ul className="mt-12 grid gap-5 lg:mt-14 lg:grid-cols-3">
            {heroCards.map((card, i) => {
              const Icon = HERO_CARD_ICONS[i];
              return (
                <li key={card.title} className="card-soft group relative flex items-start gap-5 p-6 transition duration-200 hover:border-secondary lg:flex-col xl:flex-row">
                  <span className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
                    <Icon size={30} strokeWidth={2} aria-hidden />
                  </span>
                  {/* Fills the card, so "Read more" sits at the bottom of all three cards even when a title wraps. */}
                  <div className="flex flex-1 flex-col self-stretch">
                    <h2 className="text-lg leading-snug font-bold text-primary">
                      <Link href={HERO_CARD_LINKS[i]} className="after:absolute after:inset-0 after:rounded-[20px] group-hover:text-secondary">
                        {card.title}
                      </Link>
                    </h2>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{card.summary}</p>
                    <span className="link mt-auto inline-flex items-center gap-2 self-start pt-3" aria-hidden>
                      {t('hero.cardMore')}
                      <ArrowRight size={18} strokeWidth={2} />
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Free service for job seekers (client request 2026-12-23): easy to see, right after the hero. */}
      {jobsEnabled() && (
        <div className="border-t border-line bg-white">
          <div className="mx-auto max-w-site px-5 py-12 lg:px-8 lg:py-16">
            <JobsPromo />
          </div>
        </div>
      )}

      {/* Our real work: two websites and two AI assistants (client message 2026-12-14). */}
      <section id="work" aria-labelledby="work-title" className="border-t border-line bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <SectionHeading id="work-title" title={work.title} lead={work.lead} />
          <WorkGrid t={work} newTab={newTab} className="mt-12" />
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
            <p className="flex items-center gap-2 text-sm font-medium text-balance text-ink">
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
          {/* Five services (website design added 2026-12-14, AI chatbot 2026-12-22): 2 columns on tablets; on desktop
              3 + 2, with the last two in the middle. */}
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-6 lg:*:col-span-2 lg:[&>li:nth-child(4)]:col-start-2">
            {serviceItems.map((item, i) => (
              <ServiceCard
                key={item.title}
                index={i}
                href={SERVICE_PAGES[i]}
                title={item.title}
                summary={item.summary}
                price={servicePrices[i].short}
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
          {/* Even grid (client request 2026-12-14): 3 + 2 on desktop and 2 + 2 + 1 on tablet, the last row centred. */}
          <ul className="mt-10 grid gap-6 md:grid-cols-4 lg:grid-cols-6">
            {taskItems.map((item, i) => {
              const Icon = TASK_ICONS[i];
              const place = i === 3 ? 'lg:col-start-2' : i === 4 ? 'md:col-start-2 lg:col-start-auto' : '';
              return (
                <li key={item.title} className={`card reveal flex flex-col md:col-span-2 ${place}`}>
                  <span className="flex h-12 w-12 items-center justify-center rounded-control bg-bg text-secondary">
                    <Icon size={24} strokeWidth={2} aria-hidden />
                  </span>
                  <h3 className="type-h3 mt-5 text-primary">{item.title}</h3>
                  <p className="mt-2 mb-4">{item.text}</p>
                  {/* The typical benefit, in words only (no invented numbers). */}
                  <p className="mt-auto flex items-start gap-2 border-t border-line pt-4 font-medium text-primary">
                    <TrendingUp size={18} strokeWidth={2} className="mt-0.5 shrink-0 text-success" aria-hidden />
                    {item.benefit}
                  </p>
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
      <JsonLd data={organizationJsonLd({ locale, description: t('hero.lead'), services: serviceItems.map((s) => s.title) })} />
      <JsonLd data={faqJsonLd(faq)} />
    </>
  );
}
