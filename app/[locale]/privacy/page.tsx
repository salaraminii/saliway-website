import { Fragment } from 'react';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/metadata';
import { BOOKING_PRIVACY_URL, CONTACT_EMAIL, WEB_ANALYTICS, WEB_ANALYTICS_PRIVACY_SECTION } from '@/lib/site';
import { JsonLd, pageGraph } from '@/lib/jsonld';
import { jobsEnabled } from '@/lib/jobs/config';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'privacy' });
  const meta = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, href: '/privacy', title: t('title'), description: meta('privacyDescription') });
}

/**
 * Turns <contact>…</contact>, <email>…</email> and <calcom>…</calcom> into links.
 * Open facts ([[TBD: …]]) are highlighted, so they cannot be missed before launch.
 */
function renderText(text: string, newTab: string) {
  return text.split(/(<contact>.*?<\/contact>|<email>.*?<\/email>|<calcom>.*?<\/calcom>|\[\[TBD:[^\]]*\]\])/).map((part, i) => {
    const contact = part.match(/^<contact>(.*)<\/contact>$/);
    if (contact) {
      return (
        <Link key={i} href="/contact" className="link">
          {contact[1]}
        </Link>
      );
    }
    const email = part.match(/^<email>(.*)<\/email>$/);
    if (email) {
      return CONTACT_EMAIL ? (
        <a key={i} href={`mailto:${CONTACT_EMAIL}`} className="link">
          {email[1]}
        </a>
      ) : (
        <Fragment key={i}>{email[1]}</Fragment>
      );
    }
    const calcom = part.match(/^<calcom>(.*)<\/calcom>$/);
    if (calcom) {
      return (
        <a key={i} href={BOOKING_PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="link">
          {calcom[1]}
          <span className="sr-only"> {newTab}</span>
        </a>
      );
    }
    if (part.startsWith('[[TBD')) {
      return (
        <mark key={i} className="rounded-sm bg-accent px-1 text-primary">
          {part}
        </mark>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('privacy');
  const newTab = (await getTranslations('contact'))('form.newTab');
  const nav = await getTranslations('nav');
  const meta = await getTranslations('meta');
  type Section = { title: string; body: string[] };
  const { jobs, account } = await getMessages();
  // The section about visitor statistics is shown only while Web Analytics is on (lib/site.ts).
  // The sections about Job matching and accounts are shown only while the service is open.
  const sections = [
    ...(t.raw('sections') as Section[]).filter((_, i) => WEB_ANALYTICS || i !== WEB_ANALYTICS_PRIVACY_SECTION),
    ...(jobsEnabled() ? [jobs.privacy, account.privacy] : []),
  ];

  return (
    <section className="bg-bg">
      <div className="mx-auto max-w-site px-5 pt-12 pb-16 lg:px-8 lg:pt-24 lg:pb-24">
        <div className="max-w-[68ch]">
          <h1 className="type-display text-primary">{t('title')}</h1>
          {sections.map((s) => (
            <div key={s.title} className="mt-12">
              <h2 className="type-h3 text-primary">{s.title}</h2>
              {s.body.map((p) => (
                <p key={p} className="mt-3">
                  {renderText(p, newTab)}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
      <JsonLd data={pageGraph({ locale, href: '/privacy', name: t('title'), description: meta('privacyDescription'), crumbs: [{ name: nav('privacy'), href: '/privacy' }] })} />
    </section>
  );
}
