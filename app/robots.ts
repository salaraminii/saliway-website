import type { MetadataRoute } from 'next';
import { getSiteUrl, isTestSite } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  // Test address (*.vercel.app): no crawling. Real domain: everything allowed.
  if (isTestSite()) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: new URL('/sitemap.xml', getSiteUrl()).toString(),
  };
}
