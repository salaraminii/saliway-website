import { notFound } from 'next/navigation';
import { Check, FileText, Mail, UserPen } from 'lucide-react';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import FaqList from '@/components/FaqList';
import JobsArt from '@/components/illustrations/JobsArt';
import SectionHeading from '@/components/SectionHeading';
import JobSignup from '@/components/jobs/JobSignup';
import { pickLabels } from '@/components/jobs/labels';
import type { AppLocale } from '@/i18n/routing';
import { jobsEnabled } from '@/lib/jobs/config';
import { pageMetadata } from '@/lib/metadata';

const STEP_ICONS = [FileText, UserPen, Mail];

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'jobs' });
  return {
    ...pageMetadata({ locale, href: '/jobs', title: t('title'), description: t('metaDescription') }),
    // Test phase with few places: the website links to it, but search engines do not list it yet.
    robots: { index: false, follow: false },
  };
}

/** Job matching, sign-up (docs/PROJECT-NOTES.md). Closed in production until JOBS_ENABLED=1. */
export default async function JobsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!jobsEnabled()) notFound();
  const { jobs, account } = await getMessages();
  const labels = pickLabels(jobs);
  const t = jobs.landing;
  const ex = t.example;

  return (
    <>
      <section className="bg-bg">
        <div className="mx-auto grid max-w-site items-start gap-10 px-5 pt-12 pb-16 lg:grid-cols-[1fr_minmax(0,540px)] lg:gap-14 lg:px-8 lg:pt-20 lg:pb-24">
          <div>
            <p className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-primary">{jobs.promo.badge}</span>
              <span className="type-eyebrow text-secondary">{jobs.promo.eyebrow}</span>
            </p>
            <h1 className="type-display mt-5 text-primary">{labels.title}</h1>
            <p className="type-body-lg mt-6 max-w-[52ch]">{labels.lead}</p>
            <ul className="mt-6 space-y-3">
              {jobs.promo.points.map((p) => (
                <li key={p} className="flex gap-3 font-medium text-primary">
                  <Check size={22} strokeWidth={2.5} className="mt-0.5 shrink-0 text-success" aria-hidden />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-muted">{labels.free}</p>
            <div className="tint-sky mt-10 hidden rounded-[20px] p-8 lg:block">
              <JobsArt className="mx-auto h-auto w-full max-w-[380px]" />
            </div>
          </div>
          <JobSignup labels={labels} account={{ ...account.already, code: account.code, errors: account.errors, question: account.signUp.other, signIn: account.signUp.otherLink }} locale={locale} />
        </div>
      </section>

      <section aria-labelledby="jobs-steps" className="border-t border-line bg-white">
        <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
          <SectionHeading id="jobs-steps" title={t.stepsTitle} />
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {t.steps.map((step, i) => {
              const Icon = STEP_ICONS[i];
              return (
                <li key={step.title} className="card-soft p-6">
                  <span className="tint-sky flex h-12 w-12 items-center justify-center rounded-control text-secondary">
                    <Icon size={24} strokeWidth={2} aria-hidden />
                  </span>
                  <h3 className="type-h3 mt-5 text-primary">{i + 1}. {step.title}</h3>
                  <p className="mt-2">{step.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="border-t border-line bg-bg">
        <div className="mx-auto grid max-w-site items-start gap-12 px-5 py-16 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-24">
          {/* An invented ad, clearly marked as an example. */}
          <div>
            <h2 className="type-h2 text-primary">{ex.title}</h2>
            <div className="card-soft mt-8 p-6">
              <p className="type-eyebrow text-secondary">{ex.label}</p>
              <div className="mt-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <h3 className="type-h3 text-primary">{ex.headline}</h3>
                <span className="tint-sky type-small rounded-control px-3 py-1 font-medium text-primary">{labels.page.score.replace('{score}', '9')}</span>
              </div>
              <p className="type-small mt-1 text-muted">{ex.facts}</p>
              <p className="type-small mt-4 font-medium text-primary">{labels.page.why}</p>
              <p>{ex.reason}</p>
              <p className="type-small mt-3 font-medium text-primary">{labels.page.gap}</p>
              <p>{ex.gap}</p>
            </div>
          </div>
          <div>
            <h2 className="type-h2 text-primary">{t.faqTitle}</h2>
            <FaqList items={t.faq} className="mt-8" onWhite={false} />
          </div>
        </div>
      </section>
    </>
  );
}
