// The card that leads to Job matching, on the home page and the Services page (client request 2026-12-23).
// It is not in services.items: it is free and for job seekers, while the five services are for companies.
import { getMessages } from 'next-intl/server';
import { ArrowRight, Check } from 'lucide-react';
import JobsArt from '@/components/illustrations/JobsArt';
import { Link } from '@/i18n/navigation';
import { jobsEnabled } from '@/lib/jobs/config';

export default async function JobsPromo({ className = '' }: { className?: string }) {
  if (!jobsEnabled()) return null;
  const t = (await getMessages()).jobs.promo;
  return (
    <section
      id="job-matching"
      aria-labelledby="jobs-promo-title"
      className={`on-dark grid scroll-mt-28 items-center gap-8 rounded-[20px] bg-primary p-6 text-on-dark-muted sm:p-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:p-12 ${className}`}
    >
      <div>
        <p className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-primary">{t.badge}</span>
          <span className="type-eyebrow text-white">{t.eyebrow}</span>
        </p>
        <h2 id="jobs-promo-title" className="type-h2 mt-4 text-white">{t.title}</h2>
        <p className="type-body-lg mt-4 max-w-[52ch]">{t.text}</p>
        <ul className="mt-6 space-y-2.5">
          {t.points.map((p) => (
            <li key={p} className="flex gap-3 text-white">
              <Check size={22} strokeWidth={2.5} className="mt-0.5 shrink-0 text-accent" aria-hidden />
              <span>{p}</span>
            </li>
          ))}
        </ul>
        <Link href="/jobs" className="btn-blue mt-8 w-full sm:w-auto" data-cta>
          {t.cta}
          <ArrowRight size={18} strokeWidth={2} aria-hidden />
        </Link>
      </div>
      <div className="tint-sky order-first rounded-[14px] p-5 lg:order-none lg:p-8">
        <JobsArt className="mx-auto h-auto w-full max-w-[420px]" />
      </div>
    </section>
  );
}
