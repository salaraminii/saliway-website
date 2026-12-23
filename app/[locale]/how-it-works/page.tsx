import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, Check, CircleCheck, PhoneCall } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import StepPhotos, { type Step } from '@/components/photos/StepPhotos';
import FaqList, { type FaqItem } from '@/components/FaqList';
import FinalCta from '@/components/FinalCta';
import SectionHeading from '@/components/SectionHeading';
import { JsonLd, pageGraph } from '@/lib/jsonld';

// "How it works" as its own page (client request 2026-12-12: every menu item leads to its own place).
// Approved texts only: the three steps, how we work, the free first call and the common questions.

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, href: '/how-it-works', title: meta('howTitle'), description: meta('howDescription') });
}

export default async function HowItWorksPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const home = await getTranslations('home');
  const services = await getTranslations('services');
  const contact = await getTranslations('contact');
  const meta = await getTranslations('meta');
  const steps = (await getTranslations('steps')).raw('items') as Step[];
  const principles = home.raw('about.principles') as string[];
  const faq = contact.raw('faq.items') as FaqItem[];

  return (
    <>
      {/* Laid out as the client's mock-up "How it works" (2026-12-12). */}
      <section className="section-soft">
        <div className="mx-auto max-w-site px-5 pt-12 pb-16 lg:px-8 lg:pt-20 lg:pb-24">
          <SectionHeading level={1} title={home('how.title')} lead={home('how.lead')} />
          <StepPhotos steps={steps} layout="stairs" headingLevel={2} className="mt-12 lg:mt-16" />
          <div className="mt-14 flex flex-col items-center gap-4 text-center">
            <Link href="/contact" className="btn-blue" data-cta>
              {home('hero.ctaFree')}
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </Link>
            <p className="flex items-center gap-2 text-sm font-medium text-balance text-ink">
              <CircleCheck size={18} strokeWidth={2} className="shrink-0 text-success" aria-hidden />
              {home('hero.note')}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="principles-title" className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-site gap-8 px-5 py-16 lg:grid-cols-[1.3fr_1fr] lg:gap-12 lg:px-8 lg:py-24">
          <div>
            <h2 id="principles-title" className="type-h2 text-primary">
              {home('about.principlesTitle')}
            </h2>
            <ul className="mt-8 space-y-4">
              {principles.map((p) => (
                <li key={p} className="flex gap-3">
                  <Check size={22} strokeWidth={2} className="mt-0.5 shrink-0 text-secondary" aria-hidden />
                  <span className="type-body-lg">{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* The free first call: the first step for everyone. */}
          <div className="card-soft flex flex-col justify-between gap-6 self-start p-6 lg:p-8">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full tint-sky text-secondary">
                <PhoneCall size={24} strokeWidth={2} aria-hidden />
              </span>
              <div>
                <h2 className="type-h3 text-primary">{services('firstCall.title')}</h2>
                <p className="mt-1">{services('firstCall.text')}</p>
              </div>
            </div>
            <Link href="/contact" className="btn-blue self-start" data-cta>
              {home('hero.ctaFree')}
              <ArrowRight size={18} strokeWidth={2} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="bg-bg">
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
      {/* The questions are marked up on the Contact page only: the same list twice would be a copy. */}
      <JsonLd data={pageGraph({ locale, href: '/how-it-works', name: meta('howTitle'), description: meta('howDescription'), crumbs: [{ name: home('how.title'), href: '/how-it-works' }] })} />
    </>
  );
}
