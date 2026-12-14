import type { MetadataRoute } from 'next';
import { isIndexable, siteHref } from '@/lib/site';

// AI search and answer engines, allowed by name so the site can be cited in AI answers (client request 2026-12-14).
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
  if (!isIndexable()) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: AI_CRAWLERS, allow: '/' },
    ],
    sitemap: siteHref('/sitemap.xml'),
  };
}
