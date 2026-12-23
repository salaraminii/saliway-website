import { readFileSync } from 'node:fs';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { NOTHING_POLICY, SECURITY_HEADERS } from './lib/security-headers';
import { isIndexable } from './lib/site';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The same id for the two builds of one deployment, so the scripts in the pages stay the same (scripts/build.mjs).
  generateBuildId: () => process.env.VERCEL_GIT_COMMIT_SHA || process.env.SALIWAY_BUILD_ID || null,
  // The list of our own inline scripts, made by scripts/build.mjs and used only in proxy.ts.
  env: { CSP_HASHES: process.env.CSP_HASHES_FILE ? readFileSync(process.env.CSP_HASHES_FILE, 'utf8') : '' },
  // The Swedish "about" page moved when Saliway started speaking as a team ("Om oss", decision 2026-12-11).
  async redirects() {
    return [{ source: '/sv/om-mig', destination: '/sv/om-oss', permanent: true }];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    // Only our own pictures may be resized.
    localPatterns: [
      { pathname: '/images/**', search: '' },
      { pathname: '/brand/**', search: '' },
    ],
  },
  // Security headers: lib/security-headers.ts. The Content Security Policy of the pages comes from proxy.ts.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          ...SECURITY_HEADERS,
          // Not open for search engines yet (SEARCH_ENGINES_OPEN in lib/site.ts): this covers pictures and files too.
          ...(isIndexable() ? [] : [{ key: 'X-Robots-Tag', value: 'noindex' }]),
        ],
      },
      {
        source: '/api/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: NOTHING_POLICY },
          { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
          { key: 'X-Robots-Tag', value: 'noindex' },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
