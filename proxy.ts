import { NextRequest, type NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing, type AppPathname } from './i18n/routing';
import { contentSecurityPolicy } from './lib/security-headers';

const languages = createMiddleware(routing);
const DEV = process.env.NODE_ENV === 'development';

/** Page address -> the hashes of the inline scripts in that page. Empty in development and in a plain "next build". */
const POLICIES = new Map<string, string>();
{
  const hashes = JSON.parse(process.env.CSP_HASHES || '{}') as Record<string, string[]>;
  for (const locale of routing.locales) {
    for (const [page, address] of Object.entries(routing.pathnames) as [AppPathname, string | Record<string, string>][]) {
      const list = hashes[page === '/' ? `/${locale}` : `/${locale}${page}`];
      if (!list) continue;
      const path = typeof address === 'string' ? address : address[locale];
      POLICIES.set(path === '/' ? `/${locale}` : `/${locale}${path}`, contentSecurityPolicy({ hashes: list }));
    }
  }
}

/** Chooses the language, and sends the Content Security Policy of the page (lib/security-headers.ts). */
export default function proxy(request: NextRequest): NextResponse {
  const path = request.nextUrl.pathname;
  let policy = POLICIES.get(path.length > 1 ? path.replace(/\/$/, '') : path);
  let forwarded = request;
  if (!policy && POLICIES.size && !DEV) {
    // Not one of our static pages: a 404 page, made for this request. Next.js reads the one-time code from this header.
    policy = contentSecurityPolicy({ nonce: btoa(crypto.randomUUID()) });
    const headers = new Headers(request.headers);
    headers.set('content-security-policy', policy);
    forwarded = new NextRequest(request, { headers });
  }
  const response = languages(forwarded);
  response.headers.set('Content-Security-Policy', policy ?? contentSecurityPolicy('any-inline', DEV));
  return response;
}

export const config = {
  // Skip API routes, Next.js internals and files with an extension
  // (images, sitemap.xml, robots.txt, manifest.webmanifest).
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
};
