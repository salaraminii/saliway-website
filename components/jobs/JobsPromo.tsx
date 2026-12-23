// The card that leads to Job matching, on the home page and the Services page (client request 2026-12-23).
// It is not in services.items: it is free and for job seekers, while the five services are for companies.
import { getMessages } from 'next-intl/server';
import { ArrowRight, Check } from 'lucide-react';
import Photo from '@/components/photos/Photo';
import { Link } from '@/i18n/navigation';
import { jobsEnabled } from '@/lib/jobs/config';

export default async function JobsPromo({ className = '' }: { className?: string }) {
  if (!jobsEnabled()) return null;
  const t = (await getMessages()).jobs.promo;
  return (
    <section
      id="job-matching"
      aria-labelledby="jobs-promo-title"
      className={`lively on-dark relative isolate scroll-mt-28 overflow-hidden rounded-[20px] bg-primary text-on-dark-muted ${className}`}
    >
      {/* The photo runs into the navy: down on phones, to the left from 768 px. */}
      <div className="photo-fade shot relative -z-10 aspect-[4/3] md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[54%] md:[--fade:52%] lg:w-[62%]">
        <Photo name="jobs" sizes="(min-width: 768px) 760px, 100vw" />
      </div>
      <div className="-mt-12 p-6 pt-0 sm:p-8 sm:pt-0 md:mt-0 md:max-w-[56%] md:p-8 lg:max-w-[48%] lg:p-12">
        <p className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-primary">{t.badge}</span>
          <span className="type-eyebrow text-white">{t.eyebrow}</span>
        </p>
        <h2 id="jobs-promo-title" className="lively-title type-h2 mt-4 text-white">{t.title}</h2>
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
    </section>
  );
}
