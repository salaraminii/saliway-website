import { CONTACT_EMAIL, siteHref } from '@/lib/site';

// /.well-known/security.txt (RFC 9116): where somebody can report a security problem. Made again with every deployment,
// so the date is always up to one year ahead.
export const dynamic = 'force-static';

export function GET() {
  const expires = new Date(Date.now() + 364 * 86_400_000).toISOString().replace(/\.\d+Z$/, 'Z');
  const lines = [
    CONTACT_EMAIL && `Contact: mailto:${CONTACT_EMAIL}`,
    `Contact: ${siteHref('/en/contact')}`,
    `Expires: ${expires}`,
    'Preferred-Languages: sv, en',
    `Canonical: ${siteHref('/.well-known/security.txt')}`,
    '',
  ].filter((l) => l !== null);
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
