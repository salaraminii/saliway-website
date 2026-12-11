// LinkedIn URL: client-brief.md section 1, brand guide decision D4.
export const LINKEDIN_URL = 'https://www.linkedin.com/in/salar-amini/';

// Sali in Telegram (GLOSSARY.md), the bot @Saliway_bot.
export const TELEGRAM_URL = 'https://t.me/Saliway_bot';

/** Base URL for canonical links, hreflang, sitemap and Open Graph. */
export function getSiteUrl(): URL {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (fromEnv) return new URL(fromEnv);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL('http://localhost:3000');
}

/**
 * True on the free Vercel test address (*.vercel.app).
 * The test site is hidden from search engines, so Google only indexes the real domain later.
 */
export function isTestSite(): boolean {
  return getSiteUrl().hostname.endsWith('.vercel.app');
}
