// The rules that every browser gets with our pages (docs/PROJECT-NOTES.md, "Security").
// next.config.ts sends the fixed headers. proxy.ts sends the Content Security Policy (CSP) of each page.

type Script = { hashes: readonly string[] } | { nonce: string } | 'any-inline';

/**
 * What a page may load: only files from this website. A script inside the HTML runs only if it is one of our own:
 * its hash is in the list (static pages), or it has the one-time code of this answer (404 pages).
 * So if somebody ever gets foreign code into a page, the browser refuses to run it.
 */
export function contentSecurityPolicy(script: Script, dev = false): string {
  const own = script === 'any-inline' ? ["'unsafe-inline'"] : 'nonce' in script ? [`'nonce-${script.nonce}'`] : script.hashes.map((h) => `'${h}'`);
  return [
    "default-src 'none'",
    `script-src 'self' ${own.join(' ')}${dev ? " 'unsafe-eval'" : ''}`,
    // Style files are our own. Styles on single elements (photo position, colors) are part of the HTML and can't run code.
    dev ? "style-src 'self' 'unsafe-inline'" : "style-src 'self'",
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${dev ? ' ws:' : ''}`,
    "manifest-src 'self'",
    "form-action 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ['upgrade-insecure-requests']),
  ].join('; ');
}

/** For answers that are not a page: they load nothing. */
export const NOTHING_POLICY = "default-src 'none'; frame-ancestors 'none'";

export const SECURITY_HEADERS = [
  // Always HTTPS, for two years, also for subdomains.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  // Another website that opens ours in a window can't reach into it.
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
  // Functions of the phone or computer that the site never uses.
  {
    key: 'Permissions-Policy',
    value: [
      'accelerometer', 'autoplay', 'camera', 'display-capture', 'geolocation', 'gyroscope', 'hid', 'magnetometer',
      'microphone', 'midi', 'payment', 'publickey-credentials-get', 'screen-wake-lock', 'serial', 'usb', 'xr-spatial-tracking',
    ].map((name) => `${name}=()`).join(', '),
  },
];
