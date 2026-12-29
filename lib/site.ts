// LinkedIn URL: client-brief.md section 1, brand guide decision D4.
export const LINKEDIN_URL = 'https://www.linkedin.com/in/salar-amini/';

/**
 * Visitor statistics with Vercel Web Analytics: no cookies, a visitor code that resets every day, only combined
 * numbers (client decision 2026-12-29: turn it on, privacy text first). Set to true only when the client has
 * approved the privacy text and Web Analytics is enabled for the project in Vercel. While false, the script is not
 * loaded and the privacy section about it is not shown.
 */
export const WEB_ANALYTICS = true; // client approved the privacy text on 2026-12-29
/** The privacy section about Web Analytics: privacy.sections[9] in the messages. */
export const WEB_ANALYTICS_PRIVACY_SECTION = 9;

// GitHub profile (client request 2026-12-14), used only in the structured data (sameAs).
export const GITHUB_URL = 'https://github.com/salaraminii';

// Sali in Telegram (GLOSSARY.md), the bot @Saliway_bot.
export const TELEGRAM_URL = 'https://t.me/Saliway_bot';

// Business email shown on the contact page, in the footer and in the structured data.
// Client decision 2026-12-14: Salar's Gmail for now; change it here when there is an address on the own domain.
export const CONTACT_EMAIL: string | null = 'salaramini1993@gmail.com';
// No phone number on the site (client decision 2026-12-14).
export const CONTACT_PHONE: string | null = null;

// Booking calendar for the free 30-minute first call (Cal.com link from the client, 2026-12-14). The client wants
// calendar + form. null = the contact page shows the form only. It is a plain link, no third-party script.
export const BOOKING_URL: string | null = 'https://cal.com/salar-amini/30min';

/** Cal.com's privacy policy, linked from our privacy text about the booking calendar. */
export const BOOKING_PRIVACY_URL = 'https://cal.com/privacy';

/**
 * Links for our real work, in the order of home.work.items (client message 2026-12-14): two websites, Sali and the
 * Culture Connect Academy assistant. The CCA assistant has no public link: it belongs to the customer, and every message
 * costs the customer money.
 */
export const WORK_LINKS: (string | null)[] = ['https://salifoods.com/', 'https://hamedgroup.org/', TELEGRAM_URL, null];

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
 * THE SWITCH FOR GOOGLE. false = no page, picture or file of the site may be in a search engine (client decision
 * 2026-12-23: "not in the Google index for now"). Change it to true and deploy to open the site for search engines.
 * What it changes, and what to do on that day: docs/PROJECT-NOTES.md, "Search engines".
 */
export const SEARCH_ENGINES_OPEN: boolean = false;

/** Search engines may list only the production deployment, and only when the switch above is on. */
export function isIndexable(): boolean {
  return SEARCH_ENGINES_OPEN && process.env.VERCEL_ENV === 'production';
}
