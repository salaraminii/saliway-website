import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SERVICE_PAGES, type AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { SERVICE_PRICES_SEK } from '@/lib/pages';
import { JsonLd, faqJsonLd, pageGraph, serviceJsonLd } from '@/lib/jsonld';
import FinalCta from '@/components/FinalCta';
import PhotoBand from '@/components/photos/PhotoBand';
import ServiceCard from '@/components/ServiceCard';
import { SERVICE_PHOTOS } from '@/lib/photos';
import FaqList, { type FaqItem } from '@/components/FaqList';
import ExampleCase, { type ExampleTexts } from '@/components/ExampleCase';
import WorkGrid, { type WorkTexts } from '@/components/WorkGrid';

// One page per service (client decision 2026-12-12), extended on 2026-12-14 (client request): who it is for,
// what you get, price and the free first call, the steps, the real examples (AI chatbot only), the questions,
// the other services and the call to action. Website design is the fourth service (2026-12-14), AI chatbot the fifth
// (2026-12-22).

type Props = { params: Promise<{ locale: AppLocale; service: string }> };
type Service = { title: string; summary: string; forWhom: string; gets: string; steps: string[]; faq: FaqItem[] };
type Price = { short: string; long: string };

/** The real examples (Sewa and the client cases) are on AI chatbot (client decisions 2026-12-22 and 2027-01-02);
    our websites are on website design. */
const EXAMPLE_SERVICE = '/services/chatbot';
/** Training and handover has no price of its own: it is included in AI automation and AI chatbot (2026-12-22). */
const INCLUDED_SERVICE = '/services/training';
const WEBSITE_SERVICE = '/services/website';

/** "What you get" is written as short sentences; each one becomes a line with a check. The words stay the same. */
function sentences(text: string) {
  return text.split(/(?<=\.)\s+/).filter(Boolean);
}

// Only the listed services exist; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_PAGES.map((href) => ({ service: href.split('/')[2] }));
}

/** Index of the service in services.items, or -1. */
function indexOf(service: string) {
  return SERVICE_PAGES.findIndex((href) => href === `/services/${service}`);
}

export async function generateMetadata({ params }: Props) {
  const { locale, service } = await params;
  const i = indexOf(service);
  const meta = await getTranslations({ locale, namespace: 'meta' });
  const title = (meta.raw('serviceTitles') as string[])[i];
  const description = (meta.raw('serviceDescriptions') as string[])[i];
  return pageMetadata({ locale, href: SERVICE_PAGES[i], title, description });
}

export default async function ServicePageView({ params }: Props) {
  const { locale, service } = await params;
  setRequestLocale(locale);

  const i = indexOf(service);
  const t = await getTranslations('services');
  const home = await getTranslations('home');
  const nav = await getTranslations('nav');
  const meta = await getTranslations('meta');
  const common = await getTranslations('common');
  const contact = await getTranslations('contact');
  const messages = await getMessages();
  const examples: ExampleTexts = messages.home.examples;
  const work: WorkTexts = messages.home.work;
  const items = t.raw('items') as Service[];
  const prices = t.raw('prices') as Price[];
  const item = items[i];
  const others = SERVICE_PAGES.map((href, j) => ({ href, j })).filter(({ j }) => j !== i);

  return (
    <>
      {/* Title and summary next to a photo of the work (client request 2026-12-23). */}
      <PhotoBand photo={SERVICE_PHOTOS[i]} priority>
        <Link href="/services" className="link-on-dark inline-flex min-h-11 items-center gap-2 font-medium">
          <ArrowLeft size={18} strokeWidth={2} aria-hidden />
          {home('services.more')}
        </Link>
        <h1 className="type-hero mt-3 max-lg:text-[2.25rem]">{item.title}</h1>
        <p className="type-body-lg mt-5 max-w-[34ch] text-on-dark-muted">{item.summary}</p>
      </PhotoBand>

      <section className="bg-bg">
        <div className="mx-auto max-w-site px-5 py-12 lg:px-8 lg:py-20">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <dl className="card-soft space-y-6 p-6 lg:p-8">
              <div>
                <dt className="type-h3 text-primary">{t('forWhomLabel')}</dt>
                <dd className="mt-2">{item.forWhom}</dd>
              </div>
              <div>
                <dt className="type-h3 text-primary">{t('getsLabel')}</dt>
                <dd className="mt-3">
                  <ul className="space-y-2.5">
                    {sentences(item.gets).map((line) => (
                      <li key={line} className="flex gap-2.5">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full tint-sky text-secondary">
                          <Check size={15} strokeWidth={2.5} aria-hidden />
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>

            {/* Starting price (client decision 2026-12-22, no delivery time since 2026-12-22) and the free first call. */}
            <div className="card-soft flex flex-col justify-between gap-6 p-6 lg:p-8">
              <div>
                <h2 className="type-h3 text-primary">{t('priceTitle')}</h2>
                <p className="mt-3 text-2xl leading-tight font-bold tracking-[-0.02em] text-balance text-primary lg:text-[1.75rem]">{prices[i].long}</p>
                {SERVICE_PAGES[i] !== INCLUDED_SERVICE && <p className="mt-3">{t('priceText')}</p>}
              </div>
              <Link href="/contact" className="btn-blue self-start" data-cta>
                {home('hero.ctaFree')}
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* The steps of this service */}
      <section aria-labelledby="steps-title" className="section-soft border-y border-line">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="steps-title" className="type-h2 text-primary">
            {home('how.title')}
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {item.steps.map((step, n) => (
              <li key={step} className="card-soft flex gap-4 p-6">
                <span
                  aria-hidden
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-white"
                >
                  {String(n + 1).padStart(2, '0')}
                </span>
                <p className="pt-1.5">{step}</p>
              </li>
            ))}
          </ol>
          <Link href="/how-it-works" className="link mt-8 inline-flex min-h-11 items-center gap-2">
            {common('ctaSecondary')}
            <ArrowRight size={18} strokeWidth={2} aria-hidden />
          </Link>
        </div>
      </section>

      {SERVICE_PAGES[i] === EXAMPLE_SERVICE && <ExampleCase t={examples} chats={messages.demo.chats} chatsNote={messages.demo.chatsNote} className="bg-white" />}

      {/* Websites we have built (client message 2026-12-14) */}
      {SERVICE_PAGES[i] === WEBSITE_SERVICE && (
        <section aria-labelledby="work-title" className="bg-white">
          <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
            <h2 id="work-title" className="type-h2 text-primary">
              {work.title}
            </h2>
            <WorkGrid t={work} examples={examples} newTab={contact('form.newTab')} only="website" className="mt-10 max-w-4xl" />
          </div>
        </section>
      )}

      {/* Questions about this service, also as FAQPage structured data */}
      <section aria-labelledby="service-faq-title" className="border-t border-line bg-bg">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <h2 id="service-faq-title" className="type-h2 text-primary">
              {contact('faq.title')}
            </h2>
            <FaqList items={item.faq} className="mt-8" onWhite={false} />
          </div>
        </div>
      </section>

      <section aria-labelledby="other-title" className="border-t border-line bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <h2 id="other-title" className="type-h2 text-primary">
            {t('otherTitle')}
          </h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {others.map(({ href, j }) => (
              <ServiceCard
                key={href}
                index={j}
                href={href}
                title={items[j].title}
                summary={items[j].summary}
                price={prices[j].short}
                readMore={t('readMore')}
              />
            ))}
          </ul>
        </div>
      </section>

      <FinalCta />
      <JsonLd
        data={pageGraph({
          locale,
          href: SERVICE_PAGES[i],
          name: (meta.raw('serviceTitles') as string[])[i],
          description: (meta.raw('serviceDescriptions') as string[])[i],
          crumbs: [
            { name: nav('services'), href: '/services' },
            { name: item.title, href: SERVICE_PAGES[i] },
          ],
          parts: [
            serviceJsonLd(locale, { name: item.title, description: item.summary, href: SERVICE_PAGES[i], price: SERVICE_PRICES_SEK[i] }),
            faqJsonLd(locale, SERVICE_PAGES[i], item.faq),
          ],
        })}
      />
    </>
  );
}
