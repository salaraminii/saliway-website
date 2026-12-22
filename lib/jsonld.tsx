import type { AppLocale, AppPathname } from '@/i18n/routing';
import { absoluteUrl } from './metadata';
import { CONTACT_EMAIL, CONTACT_PHONE, GITHUB_URL, LINKEDIN_URL, siteHref } from './site';

// Structured data for search engines and AI answer engines (schema.org JSON-LD).
// Real facts only, and every text comes from the same messages as the visible page, so they never differ.

type Json = Record<string, unknown>;

/** One id for Saliway and one for Salar, so the page graphs point to the same things. */
export const ORGANIZATION_ID = siteHref('/#organization');
export const FOUNDER_ID = siteHref('/#salar-amini');

/** Renders a JSON-LD script tag. "<" is escaped so no text can close the tag. */
export function JsonLd({ data }: { data: Json }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

/** Saliway as a ProfessionalService: home page. */
export function organizationJsonLd({ locale, description, services }: { locale: AppLocale; description: string; services: string[] }): Json {
  const contactPoint: Json = {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    url: absoluteUrl(locale, '/contact'),
    availableLanguage: ['Swedish', 'English'],
    areaServed: 'SE',
    ...(CONTACT_EMAIL ? { email: CONTACT_EMAIL } : {}),
    ...(CONTACT_PHONE ? { telephone: CONTACT_PHONE } : {}),
  };
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': ORGANIZATION_ID,
    name: 'Saliway',
    url: absoluteUrl(locale, '/'),
    logo: siteHref('/brand/saliway-icon-180.png'),
    image: siteHref('/brand/saliway-logo-white-on-navy.png'),
    description,
    ...(CONTACT_EMAIL ? { email: CONTACT_EMAIL } : {}),
    ...(CONTACT_PHONE ? { telephone: CONTACT_PHONE } : {}),
    contactPoint,
    sameAs: [LINKEDIN_URL, GITHUB_URL],
    founder: { '@type': 'Person', '@id': FOUNDER_ID, name: 'Salar Amini', sameAs: [LINKEDIN_URL] },
    address: { '@type': 'PostalAddress', addressLocality: 'Örebro', addressCountry: 'SE' },
    areaServed: { '@type': 'Country', name: 'Sweden' },
    knowsLanguage: ['sv', 'en'],
    makesOffer: services.map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })),
  };
}

/** FAQPage from the same question list the page shows. */
export function faqJsonLd(items: { q: string; a: string }[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

/** BreadcrumbList. The first item is always the home page, named "Saliway". */
export function breadcrumbJsonLd(locale: AppLocale, crumbs: { name: string; href: AppPathname }[]): Json {
  const all = [{ name: 'Saliway', href: '/' as AppPathname }, ...crumbs];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(locale, c.href),
    })),
  };
}

/** Salar Amini, the founder: About page. jobTitle as given by the client (2026-12-14). */
export function founderJsonLd(locale: AppLocale, name: string): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': FOUNDER_ID,
    name,
    jobTitle: 'AI Automation Specialist & AI Consultant',
    image: siteHref('/images/salar-amini.jpg'),
    url: absoluteUrl(locale, '/about'),
    worksFor: { '@type': 'ProfessionalService', '@id': ORGANIZATION_ID, name: 'Saliway' },
    sameAs: [LINKEDIN_URL],
  };
}

/** One service page. `price` is the starting price in SEK excl. VAT (client decision 2026-12-22); none when included. */
export function serviceJsonLd(
  locale: AppLocale,
  href: AppPathname,
  name: string,
  description: string,
  price?: number,
): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url: absoluteUrl(locale, href),
    provider: { '@type': 'ProfessionalService', '@id': ORGANIZATION_ID, name: 'Saliway', url: absoluteUrl(locale, '/') },
    areaServed: { '@type': 'Country', name: 'Sweden' },
    ...(price && {
      offers: {
        '@type': 'Offer',
        url: absoluteUrl(locale, href),
        priceSpecification: {
          '@type': 'PriceSpecification',
          minPrice: price,
          priceCurrency: 'SEK',
          valueAddedTaxIncluded: false,
        },
      },
    }),
  };
}
