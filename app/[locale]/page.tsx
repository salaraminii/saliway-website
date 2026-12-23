import Image from 'next/image';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { ExternalLink } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SERVICE_PAGES, type AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { SERVICE_PRICES_SEK } from '@/lib/pages';
import { LINKEDIN_URL } from '@/lib/site';
import { JsonLd, founderJsonLd, organizationJsonLd, pageGraph, websiteJsonLd } from '@/lib/jsonld';
import HeroTitle from '@/components/home/HeroTitle';
import MindPhoto from '@/components/home/MindPhoto';
import TaskDemo, { TaskCtaTitle, TaskProvider } from '@/components/home/TaskDemo';
import WorkShowcase from '@/components/home/WorkShowcase';
import JobsPromo from '@/components/jobs/JobsPromo';
import ServiceList from '@/components/home/ServiceList';
import CtaBand from '@/components/photos/CtaBand';
import PhotoBand from '@/components/photos/PhotoBand';
import StepPhotos, { type Step } from '@/components/photos/StepPhotos';
import { SERVICE_PHOTOS } from '@/lib/photos';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    href: '/',
    // Keyword first for search (client decision 2026-12-12).
    absoluteTitle: meta('homeTitle'),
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
  const meta = await getTranslations('meta');
  const newTab = (await getTranslations('contact'))('form.newTab');
  const services = await getTranslations('services');
  const steps = (await getTranslations('steps')).raw('items') as Step[];
  const serviceItems = services.raw('items') as { title: string; summary: string }[];
  const servicePrices = services.raw('prices') as { short: string }[];
  const { demo, home } = await getMessages();

  return (
    <TaskProvider>
      {/* Hero: what we do in one sentence, a photo of the idea, one blue button, and the demo on the edge of the photo. */}
      <PhotoBand media={<MindPhoto />} size="home">
        <HeroTitle lines={t.raw('hero.titleLines') as string[]} />
        <p className="type-body-lg mt-6 max-w-[34ch] text-on-dark-muted">{t('hero.intro')}</p>
        <Link href="/contact" className="btn-blue mt-7 lg:text-base">
          {t('hero.ctaFree')}
        </Link>
      </PhotoBand>
      <section className="flow-root bg-white">
        <div className="mx-auto max-w-site px-5 pb-14 lg:px-8 lg:pb-20">
          <TaskDemo t={demo.tasks} className="relative -mt-8 md:-mt-12 lg:-mt-24" />
        </div>
      </section>

      {/* The honesty promise and the founder. The photo runs to the right edge of the screen. */}
      <section aria-labelledby="founder-title" className="lively on-dark grid bg-primary text-white md:grid-cols-[minmax(0,1fr)_38%]">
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
        {/* The photo has extra wall on the left and right, so a wide box never cuts the head or the tie. */}
        <div className="shot relative aspect-square md:aspect-auto md:min-h-[440px] lg:min-h-[max(500px,20vw)]">
          <Image
            src="/images/salar-amini-founder-of-saliway.jpg"
            alt={common('founderName')}
            fill
            sizes="(min-width: 2560px) 42vw, (min-width: 768px) 1050px, 210vw"
            className="object-cover"
          />
        </div>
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

      {/* A price list, not cards. The whole row is the link, and the photo shows the service. */}
      <section aria-labelledby="services-title" className="border-y border-line bg-bg">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="services-title" className="type-section text-primary">
            {t('services.pricesTitle')}
          </h2>
          <ServiceList
            className="mt-6 lg:mt-10"
            rows={SERVICE_ORDER.map((i) => ({
              href: SERVICE_PAGES[i],
              title: serviceItems[i].title,
              summary: serviceItems[i].summary,
              price: servicePrices[i].short,
              photo: SERVICE_PHOTOS[i],
            }))}
          />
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
          <StepPhotos steps={steps} className="mt-8 lg:mt-12" />
        </div>
      </section>

      <CtaBand
        id="home-cta-title"
        title={<TaskCtaTitle fallback={demo.tasks.ctaDefault} titles={demo.tasks.items.map((item) => item.cta)} />}
        text={t('cta.text')}
        button={t('hero.ctaFree')}
      />

      <JsonLd
        data={pageGraph({
          locale,
          href: '/',
          name: meta('homeTitle'),
          description: meta('homeDescription'),
          parts: [
            websiteJsonLd(locale, t('hero.lead')),
            organizationJsonLd({
              locale,
              description: t('hero.lead'),
              services: SERVICE_ORDER.map((i) => ({ name: serviceItems[i].title, description: serviceItems[i].summary, href: SERVICE_PAGES[i], price: SERVICE_PRICES_SEK[i] })),
            }),
            founderJsonLd(locale, common('founderName')),
          ],
        })}
      />
    </TaskProvider>
  );
}
