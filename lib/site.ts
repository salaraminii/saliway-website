// LinkedIn URL: client-brief.md section 1, brand guide decision D4.
export const LINKEDIN_URL = 'https://www.linkedin.com/in/salar-amini/';

// GitHub profile (client request 2026-12-14), used only in the structured data (sameAs).
export const GITHUB_URL = 'https://github.com/salaraminii';

// Sali in Telegram (GLOSSARY.md), the bot @Saliway_bot.
export const TELEGRAM_URL = 'https://t.me/Saliway_bot';

// Business email and phone shown on the site and in the structured data.
// null = not decided by the client yet (asked 2026-12-14); the site then shows neither.
export const CONTACT_EMAIL: string | null = null;
export const CONTACT_PHONE: string | null = null;

/**
 * The site address until the custom domain is ready (client decision 2026-12-14).
 * To move to the domain: set NEXT_PUBLIC_SITE_URL in Vercel and build again. Nothing else in the code changes.
 */
export const DEFAULT_SITE_URL = 'https://saliway-website.vercel.app';

/** The one source of truth for the base URL: canonical, hreflang, sitemap, robots, Open Graph, JSON-LD, llms.txt. */
export function getSiteUrl(): URL {
  return new URL(process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL);
}

/** Absolute URL of a file or path on this site, for example "/brand/saliway-icon-180.png". */
export function siteHref(path: string): string {
  return new URL(path, getSiteUrl()).toString();
}

/**
 * True only on the Vercel production deployment (client decision 2026-12-14).
 * Previews and local development stay out of search engines: noindex, nofollow and "Disallow: /".
 */
export function isIndexable(): boolean {
  return process.env.VERCEL_ENV === 'production';
}
