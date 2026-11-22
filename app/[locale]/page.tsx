import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  ArrowDown,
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
import { pageMetadata } from '@/lib/metadata';
import { LINKEDIN_URL } from '@/lib/site';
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
    absoluteTitle: `${common('brand')} – ${common('tagline')}`,
    description: meta('homeDescription'),
  });
}

const SERVICE_ICONS = [Search, Workflow, GraduationCap];
const TASK_ICONS = [Receipt, Mail, ChartColumn, FileText, ArrowLeftRight];

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('home');
  const common = await getTranslations('common');
  const services = await getTranslations('services');
  const about = await getTranslations('about');
  const steps = (await getTranslations('steps')).raw('items') as Step[];
  const serviceItems = services.raw('items') as { title: string; gets: string }[];
  const principles = t.raw('about.principles') as string[];
  const taskItems = t.raw('tasks.items') as { title: string; text: string }[];
  const contact = await getTranslations('contact');
  const faq = contact.raw('faq.items') as FaqItem[];

  return (
    <>
      {/* Hero: brand guide 9.2. Answers the four "first 10 seconds" questions (brief 5). */}
      <section className="bg-bg">
        <div className="mx-auto grid max-w-site items-center gap-12 px-5 pt-12 pb-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-8 lg:pt-24 lg:pb-28">
          <div>
          <p className="type-eyebrow text-secondary">{common('eyebrow')}</p>
          <h1 className="type-display mt-4 text-primary">{common('tagline')}</h1>
          <p className="type-body-lg mt-6 max-w-[60ch]">{t('hero.lead')}</p>
          <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
            <Link href="/contact" className="btn-primary">
              {common('ctaPrimary')}
            </Link>
            <a href="#how-it-works" className="link inline-flex min-h-11 items-center gap-2">
              {common('ctaSecondary')}
              <ArrowDown size={18} strokeWidth={2} aria-hidden />
            </a>
          </div>
          </div>
          <HeroIllustration className="mx-auto w-full max-w-md lg:max-w-none" />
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

      {/* Trust: real photo, real background, the method (brief 7) */}
      <section aria-labelledby="about-title" className="bg-white">
        <div className="mx-auto grid max-w-site items-start gap-10 px-5 py-16 md:grid-cols-[minmax(0,320px)_1fr] md:gap-16 lg:px-8 lg:py-24">
          <Image
            src="/images/salar-amini.jpg"
            alt={about('photoAlt')}
            width={1024}
            height={1024}
            sizes="(min-width: 768px) 320px, 280px"
            className="w-full max-w-[280px] rounded-card border border-line md:max-w-[320px]"
          />
          <div>
            <p className="type-eyebrow text-secondary">{t('about.eyebrow')}</p>
            <h2 id="about-title" className="type-h2 mt-3 text-primary">
              {common('founderName')}
            </h2>
            <p className="mt-2 font-medium text-muted">{t('about.role')}</p>
            <p className="mt-6 max-w-[60ch]">{t('about.text')}</p>

            <h3 className="type-h3 mt-10 text-primary">{t('about.principlesTitle')}</h3>
            <ul className="mt-4 space-y-3">
              {principles.map((p) => (
                <li key={p} className="flex gap-3">
                  <Check size={22} strokeWidth={2} className="mt-0.5 shrink-0 text-secondary" aria-hidden />
                  <span>{p}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2">
              <Link href="/about" className="link inline-flex min-h-11 items-center gap-2">
                {t('about.more')}
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </Link>
              <a href={LINKEDIN_URL} className="link inline-flex min-h-11 items-center gap-2">
                {common('linkedinProfile')}
                <ExternalLink size={16} strokeWidth={2} aria-hidden />
              </a>
            </div>
          </div>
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
