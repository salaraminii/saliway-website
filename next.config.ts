import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The Swedish "about" page moved when Saliway started speaking as a team ("Om oss", decision 2026-12-11).
  async redirects() {
    return [{ source: '/sv/om-mig', destination: '/sv/om-oss', permanent: true }];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // Security headers (Next.js docs: next.config.js -> headers).
  // HSTS is left to Vercel, which sends it on every HTTPS domain.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
