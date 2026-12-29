import type { AppLocale, AppPathname } from '@/i18n/routing';
import en from '@/messages/en.json';
import sv from '@/messages/sv.json';
import { absoluteUrl } from './metadata';
import { pageInfo, type PageInfo } from './pages';
import { LICENSES, PHOTO_CREDITS } from './photo-credits';
import { PHOTOS, type PhotoName } from './photos';
import { CONTACT_EMAIL, CONTACT_PHONE, GITHUB_URL, LINKEDIN_URL, siteHref } from './site';

// Structured data for search engines and AI answer engines (schema.org JSON-LD).
// Real facts only, and every text comes from the same messages as the visible page, so they never differ.
// Each page sends one graph (pageGraph): the page, its photo, the path to it, and what it is about. The parts point to
// each other with ids, so a search engine sees one company, one founder and one website, not a new one on every page.

type Json = Record<string, unknown>;

const ORGANIZATION_ID = siteHref('/#organization');
const FOUNDER_ID = siteHref('/#salar-amini');
const WEBSITE_ID = siteHref('/#website');

/** Renders a JSON-LD script tag. "<" is escaped so no text can close the tag. */
export function JsonLd({ data }: { data: Json }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

/** Saliway in a few words, for pages where it is not the main thing. */
const saliway = (locale: AppLocale): Json => ({ '@type': 'ProfessionalService', '@id': ORGANIZATION_ID, name: 'Saliway', url: absoluteUrl(locale, '/') });

/** A photo with its photographer and license, as Google Images asks for it. */
function photo(locale: AppLocale, name: PhotoName): Json {
  const { by, page, from } = PHOTO_CREDITS[name];
  return {
    '@type': 'ImageObject',
    contentUrl: siteHref(PHOTOS[name].src),
    caption: { sv, en }[locale].photos[name],
    creator: { '@type': /Team|Family/.test(by) ? 'Organization' : 'Person', name: by },
    creditText: `${by} / ${from}`,
    copyrightNotice: by,
    license: LICENSES[from],
    acquireLicensePage: page,
  };
}

/** The structured data of one page. `parts`: what the page is about, for example a service and its questions. */
export function pageGraph({
  locale,
  href,
  name,
  description,
  crumbs = [],
  parts = [],
  info: own,
  image,
}: {
  locale: AppLocale;
  href: AppPathname;
  name: string;
  description: string;
  /** The path from the home page to this page, without the home page. */
  crumbs?: { name: string; href: AppPathname }[];
  parts?: Json[];
  /** Pages without an entry in lib/pages.ts (the articles): their own date and kind of page. */
  info?: Partial<Omit<PageInfo, 'photo'>>;
  /** Pages without a photo (the articles): the address of their own share image. */
  image?: string;
}): Json {
  const url = absoluteUrl(locale, href);
  const info = { ...pageInfo(href), ...own };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': info.type,
        '@id': `${url}#webpage`,
        url,
        name,
        description,
        inLanguage: locale,
        dateModified: info.updated,
        isPartOf: { '@type': 'WebSite', '@id': WEBSITE_ID, name: 'Saliway', url: absoluteUrl(locale, '/') },
        about: { '@id': ORGANIZATION_ID },
        publisher: saliway(locale),
        primaryImageOfPage: image ? { '@type': 'ImageObject', contentUrl: siteHref(image), width: 1200, height: 630 } : photo(locale, info.photo),
        ...(crumbs.length ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
      },
      ...(crumbs.length ? [breadcrumbs(locale, url, crumbs)] : []),
      ...parts,
    ],
  };
}

/** BreadcrumbList. The first item is always the home page, named "Saliway". */
function breadcrumbs(locale: AppLocale, url: string, crumbs: { name: string; href: AppPathname }[]): Json {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: [{ name: 'Saliway', href: '/' as AppPathname }, ...crumbs].map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(locale, c.href),
    })),
  };
}

/** The website itself. Google takes the name in the search results from here (home page only). */
export function websiteJsonLd(locale: AppLocale, description: string): Json {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: 'Saliway',
    url: absoluteUrl(locale, '/'),
    description,
    inLanguage: ['sv', 'en'],
    publisher: { '@id': ORGANIZATION_ID },
  };
}

export type ServiceFact = { name: string; description: string; href: AppPathname; price?: number };

/** Saliway as a ProfessionalService, with all services and starting prices: home page. */
export function organizationJsonLd({ locale, description, services }: { locale: AppLocale; description: string; services: ServiceFact[] }): Json {
  return {
    '@type': 'ProfessionalService',
    '@id': ORGANIZATION_ID,
    name: 'Saliway',
    url: absoluteUrl(locale, '/'),
    logo: { '@type': 'ImageObject', url: siteHref('/brand/saliway-icon-512.png'), width: 512, height: 512 },
    image: siteHref('/brand/saliway-logo-white-on-navy.png'),
    description,
    slogan: { sv, en }[locale].common.tagline,
    ...(CONTACT_EMAIL ? { email: CONTACT_EMAIL } : {}),
    ...(CONTACT_PHONE ? { telephone: CONTACT_PHONE } : {}),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      url: absoluteUrl(locale, '/contact'),
      availableLanguage: ['Swedish', 'English'],
      areaServed: 'SE',
      ...(CONTACT_EMAIL ? { email: CONTACT_EMAIL } : {}),
      ...(CONTACT_PHONE ? { telephone: CONTACT_PHONE } : {}),
    },
    sameAs: [LINKEDIN_URL, GITHUB_URL],
    founder: { '@id': FOUNDER_ID },
    address: { '@type': 'PostalAddress', addressLocality: 'Örebro', addressRegion: 'Örebro län', addressCountry: 'SE' },
    areaServed: [
      { '@type': 'City', name: 'Örebro' },
      { '@type': 'Country', name: { sv: 'Sverige', en: 'Sweden' }[locale] },
    ],
    knowsLanguage: ['sv', 'en'],
    knowsAbout: services.map((s) => s.name),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: { sv, en }[locale].nav.services,
      itemListElement: services.map((s) => ({
        ...offer(locale, s.href, s.price),
        itemOffered: { '@type': 'Service', '@id': `${absoluteUrl(locale, s.href)}#service`, name: s.name, description: s.description, url: absoluteUrl(locale, s.href) },
      })),
    },
  };
}

/** The starting price in SEK without VAT (client decision 2026-12-22). No price when the service is included. */
const offer = (locale: AppLocale, href: AppPathname, price?: number): Json => ({
  '@type': 'Offer',
  url: absoluteUrl(locale, href),
  ...(price ? { priceSpecification: { '@type': 'PriceSpecification', minPrice: price, priceCurrency: 'SEK', valueAddedTaxIncluded: false } } : {}),
});

/** Salar Amini, the founder: home and About page. jobTitle as given by the client (2026-12-14). */
export function founderJsonLd(locale: AppLocale, name: string): Json {
  return {
    '@type': 'Person',
    '@id': FOUNDER_ID,
    name,
    jobTitle: 'AI Automation Specialist & AI Consultant',
    image: siteHref('/images/salar-amini.jpg'),
    url: absoluteUrl(locale, '/about'),
    worksFor: saliway(locale),
    sameAs: [LINKEDIN_URL, GITHUB_URL],
  };
}

/** One service page. */
export function serviceJsonLd(locale: AppLocale, { name, description, href, price }: ServiceFact): Json {
  const url = absoluteUrl(locale, href);
  return {
    '@type': 'Service',
    '@id': `${url}#service`,
    name,
    serviceType: name,
    description,
    url,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    image: siteHref(PHOTOS[pageInfo(href).photo].src),
    provider: { ...saliway(locale), address: { '@type': 'PostalAddress', addressLocality: 'Örebro', addressCountry: 'SE' } },
    areaServed: { '@type': 'Country', name: { sv: 'Sverige', en: 'Sweden' }[locale] },
    ...(price ? { offers: offer(locale, href, price) } : {}),
  };
}

/** The question list of the page. Google no longer shows it as a special result (May 2026), other search and AI engines read it. */
export function faqJsonLd(locale: AppLocale, href: AppPathname, items: { q: string; a: string }[]): Json {
  return {
    '@type': 'FAQPage',
    '@id': `${absoluteUrl(locale, href)}#faq`,
    inLanguage: locale,
    isPartOf: { '@id': `${absoluteUrl(locale, href)}#webpage` },
    mainEntity: items.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
  };
}

/** One article (client decision 2026-12-29), as a part of pageGraph. Salar is the author, Saliway the publisher. */
export function articleJsonLd(input: {
  locale: AppLocale;
  href: AppPathname;
  title: string;
  description: string;
  published: string;
  updated?: string;
  image: string;
}): Json {
  const url = absoluteUrl(input.locale, input.href);
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: input.title,
    description: input.description,
    url,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    inLanguage: input.locale,
    datePublished: input.published,
    dateModified: input.updated ?? input.published,
    image: siteHref(input.image),
    author: { '@type': 'Person', '@id': FOUNDER_ID, name: 'Salar Amini', url: absoluteUrl(input.locale, '/about'), sameAs: [LINKEDIN_URL] },
    publisher: { ...saliway(input.locale), logo: { '@type': 'ImageObject', url: siteHref('/brand/saliway-icon-512.png'), width: 512, height: 512 } },
  };
}
