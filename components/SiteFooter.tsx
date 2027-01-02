import type { ReactNode } from 'react';
import Image from 'next/image';
import { getMessages, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { SERVICE_PAGES, type AppPathname } from '@/i18n/routing';
import { ExternalLink, Mail, MapPin } from 'lucide-react';
import { jobsEnabled } from '@/lib/jobs/config';
import { CONTACT_EMAIL, LINKEDIN_URL, TELEGRAM_URL } from '@/lib/site';
import { visibleArticles } from '@/lib/articles/content';

const linkClass = 'link-on-dark inline-flex min-h-11 items-center gap-1';

function Column({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="type-eyebrow text-white">
        {title}
      </h2>
      <ul className="mt-3 flex flex-col">{children}</ul>
    </nav>
  );
}

// Brand guide 9.7: navy background, white logo, muted text, light-blue links.
// Columns (client request 2026-12-14): Services, Company, Contact. No organisation number yet.
export default async function SiteFooter() {
  const t = await getTranslations('footer');
  const nav = await getTranslations('nav');
  const common = await getTranslations('common');
  const home = await getTranslations('home');
  const contact = await getTranslations('contact');
  const area = (await getTranslations('llms'))('area');
  const services = (await getTranslations('services')).raw('items') as { title: string }[];
  const newTab = contact('form.newTab');
  const jobs = jobsEnabled() ? (await getMessages()).jobs.promo.name : null;

  const company: { href: AppPathname; label: string }[] = [
    { href: '/how-it-works', label: home('how.title') },
    // Articles (client decision 2026-12-29), once an approved article exists.
    ...(visibleArticles().length ? [{ href: '/articles' as AppPathname, label: nav('articles') }] : []),
    { href: '/about', label: nav('about') },
    { href: '/privacy', label: nav('privacy') },
  ];

  return (
    <footer className="on-dark bg-primary text-on-dark-muted">
      {/* Extra bottom space on mobile, so the round chat button never covers the last line. */}
      <div className="mx-auto max-w-site px-5 pt-16 pb-28 lg:px-8 lg:pb-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div>
            {/* 240 px: minimum width with tagline (brand guide 3.3, rule 7) */}
            <Image
              src="/brand/saliway-logo-white.svg"
              alt={common('brand')}
              width={240}
              height={124}
              unoptimized
              className="h-auto w-60"
            />
            <p className="mt-8 max-w-sm">{common('eyebrow')}</p>
            {/* Said on every page, for people and for local search. */}
            <p className="mt-3 max-w-sm">{area}</p>
          </div>

          <Column id="footer-services" title={nav('services')}>
            {services.map((s, i) => (
              <li key={s.title}>
                <Link href={SERVICE_PAGES[i]} className={linkClass}>
                  {s.title}
                </Link>
              </li>
            ))}
            {jobs && (
              <li>
                <Link href="/jobs" className={linkClass}>
                  {jobs}
                </Link>
              </li>
            )}
          </Column>

          <Column id="footer-company" title={t('company')}>
            {company.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className={linkClass}>
                  {c.label}
                </Link>
              </li>
            ))}
          </Column>

          <Column id="footer-contact" title={nav('contact')}>
            <li>
              <Link href="/contact" className={linkClass}>
                {common('ctaPrimary')}
              </Link>
            </li>
            {CONTACT_EMAIL && (
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className={`${linkClass} gap-2 break-all`}>
                  <Mail size={16} strokeWidth={2} className="shrink-0" aria-hidden />
                  {CONTACT_EMAIL}
                </a>
              </li>
            )}
            <li className="flex min-h-11 items-center gap-2">
              <MapPin size={16} strokeWidth={2} className="shrink-0" aria-hidden />
              {contact('info.location')}
            </li>
            {LINKEDIN_URL && (
              <li>
                <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {common('linkedin')}
                  <span className="sr-only"> {newTab}</span>
                  <ExternalLink size={14} strokeWidth={2} aria-hidden />
                </a>
              </li>
            )}
            <li>
              <a href={TELEGRAM_URL} className={linkClass}>
                {t('telegram')}
              </a>
            </li>
          </Column>
        </div>
        <p className="type-small mt-12">{t('copyright', { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}
