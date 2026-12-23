import Image from 'next/image';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SERVICE_PAGES, type AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { LINKEDIN_URL } from '@/lib/site';
import { JsonLd, organizationJsonLd } from '@/lib/jsonld';
import type { Step } from '@/components/ProcessSteps';
import TaskDemo, { TaskCtaTitle, TaskProvider } from '@/components/home/TaskDemo';
import WorkShowcase from '@/components/home/WorkShowcase';
import JobsPromo from '@/components/jobs/JobsPromo';
import StepLine from '@/components/home/StepLine';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: 'common' });
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    href: '/',
    // Keyword first for search (client decision 2026-12-12).
    absoluteTitle: `${common('eyebrow')} | ${common('brand')}`,
    description: meta('homeDescription'),
  });
}

/** Services in the order of the price list: audit, automation, chatbot, website, training (index in services.items). */
const SERVICE_ORDER = [0, 1, 4, 3, 2];

/** Home page, "start with a task" (client chose this design on 2026-12-23). */
export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('home');
  const common = await getTranslations('common');
  const nav = await getTranslations('nav');
  const cta = await getTranslations('cta');
  const newTab = (await getTranslations('contact'))('form.newTab');
  const services = await getTranslations('services');
  const steps = (await getTranslations('steps')).raw('items') as Step[];
  const serviceItems = services.raw('items') as { title: string; summary: string }[];
  const servicePrices = services.raw('prices') as { short: string }[];
  const { demo, home } = await getMessages();

  return (
    <TaskProvider>
      {/* Hero: the question, one blue button, and the demo. All of it fits a 1440 x 900 screen. */}
      <section className="bg-white">
        <div className="mx-auto max-w-site px-5 pt-10 pb-14 lg:px-8 lg:pt-12 lg:pb-18">
          <div className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <h1 className="type-hero text-primary lg:text-[clamp(3.25rem,5vw,4.5rem)]">{cta('title')}</h1>
            <div>
              <p className="type-body-lg text-balance">{t('hero.intro')}</p>
              <Link href="/contact" className="btn-blue mt-5 lg:text-base">
                {t('hero.ctaFree')}
              </Link>
            </div>
          </div>
          <TaskDemo t={demo.tasks} className="mt-8 lg:mt-10" />
        </div>
      </section>

      {/* The honesty promise and the founder. The photo runs to the right edge of the screen. */}
      <section aria-labelledby="founder-title" className="on-dark grid bg-primary text-white md:grid-cols-[minmax(0,1fr)_38%]">
        <div className="self-center px-5 pt-16 pb-12 md:py-14 md:pr-10 lg:py-18 lg:pr-16 lg:pl-[max(2rem,calc((100%/0.62-1200px)/2+2rem))]">
          <span aria-hidden className="block h-1.5 w-12 rounded-[3px] bg-accent" />
          <h2 id="founder-title" className="type-section mt-6 max-w-[17em]">
            {t('quote')}
          </h2>
          <p className="type-body-lg mt-7 font-semibold">{t('about.founderCaption')}</p>
          <p className="mt-3 flex gap-7 font-medium">
            <Link href="/about" className="link-on-dark inline-flex min-h-11 items-center">
              {nav('about')}
            </Link>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="link-on-dark inline-flex min-h-11 items-center gap-1">
              {common('linkedin')}
              <span className="sr-only"> {newTab}</span>
              <ExternalLink size={14} strokeWidth={2} aria-hidden />
            </a>
          </p>
        </div>
        <Image
          src="/images/salar-amini.jpg"
          alt={common('founderName')}
          width={1024}
          height={1024}
          sizes="(min-width: 768px) 38vw, 100vw"
          className="aspect-square h-auto w-full object-cover object-[50%_20%] md:aspect-auto md:h-full md:min-h-[440px] lg:h-[500px]"
        />
      </section>

      <section id="work" aria-labelledby="work-title" className="bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="work-title" className="type-section text-primary">
            {home.work.title}
          </h2>
          <p className="type-body-lg mt-4 max-w-[60ch]">{home.work.lead}</p>
          <WorkShowcase t={home.work} chats={demo.chats} newTab={newTab} className="mt-8 lg:mt-12" />
        </div>
      </section>

      {/* A price list, not cards. The whole row is the link. */}
      <section aria-labelledby="services-title" className="border-y border-line bg-bg">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="services-title" className="type-section text-primary">
            {t('services.pricesTitle')}
          </h2>
          <ul className="mt-6 border-b border-line lg:mt-8">
            {SERVICE_ORDER.map((i) => (
              <li key={serviceItems[i].title} className="border-t border-line">
                <Link
                  href={SERVICE_PAGES[i]}
                  className="group grid items-center gap-1 py-5 lg:grid-cols-[300px_minmax(0,1fr)_230px_24px] lg:gap-8"
                >
                  <span className="type-h3 text-primary transition-colors group-hover:text-secondary">{serviceItems[i].title}</span>
                  <span>{serviceItems[i].summary}</span>
                  <span className="font-bold text-primary">{servicePrices[i].short}</span>
                  <ArrowRight size={20} strokeWidth={2} className="hidden text-secondary lg:block" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-base">{t('services.note')}</p>
          {/* The free service for job seekers (client request 2026-12-23). */}
          <JobsPromo className="mt-14 lg:mt-20" />
        </div>
      </section>

      <section id="how-it-works" aria-labelledby="how-title" className="bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="how-title" className="type-section text-primary">
            {t('how.title')}
          </h2>
          <p className="type-body-lg mt-4 max-w-[60ch]">{t('how.lead')}</p>
          <StepLine steps={steps} className="mt-8 lg:mt-12" />
        </div>
      </section>

      <section aria-labelledby="home-cta-title" className="on-blue bg-secondary text-white">
        <div className="mx-auto flex max-w-site flex-col items-start gap-8 px-5 py-14 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-20">
          <div>
            <h2 id="home-cta-title" className="type-section">
              <TaskCtaTitle fallback={demo.tasks.ctaDefault} titles={demo.tasks.items.map((item) => item.cta)} />
            </h2>
            <p className="type-body-lg mt-3">{t('cta.text')}</p>
          </div>
          <Link href="/contact" className="btn-light shrink-0">
            {t('hero.ctaFree')}
          </Link>
        </div>
      </section>

      <JsonLd data={organizationJsonLd({ locale, description: t('hero.lead'), services: serviceItems.map((s) => s.title) })} />
    </TaskProvider>
  );
}
