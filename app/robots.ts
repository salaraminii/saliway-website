import type { MetadataRoute } from 'next';
import { isIndexable, siteHref } from '@/lib/site';

// AI search and answer engines, named one by one so the site can be cited in AI answers (client request 2026-12-14).
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
];

export default function robots(): MetadataRoute.Robots {
  // Previews and local development: no crawling at all.
  if (process.env.VERCEL_ENV !== 'production') {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  // The switch in lib/site.ts is off: every answer says "noindex". Search engines must be able to read that, so they are
  // not blocked here (a blocked page can still be listed). AI crawlers wait outside until the site opens.
  if (!isIndexable()) {
    return { rules: [{ userAgent: '*', allow: '/' }, { userAgent: AI_CRAWLERS, disallow: '/' }] };
  }
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: '/api/' },
      { userAgent: AI_CRAWLERS, allow: '/', disallow: '/api/' },
    ],
    sitemap: siteHref('/sitemap.xml'),
  };
}
