// Personal links in the emails: they sign the person in without a code (app/api/account/route.ts). Server only.
// A link holds the user id, a version and a signature, so nothing secret is stored in the database.
// In page links the code is after "#": browsers never send that part to a server, so it is not in any log.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { getPathname } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { siteHref } from '@/lib/site';

type Kind = 'page' | 'stop';

/** A key for one purpose, made from the one secret. Also used for sign-in codes (lib/account/codes.ts). */
export function derivedKey(purpose: string): Buffer {
  const secret = process.env.JOBS_LINK_SECRET || process.env.CHAT_IP_SALT;
  if (!secret) {
    if (process.env.VERCEL_ENV) throw new Error('JOBS_LINK_SECRET or CHAT_IP_SALT is missing');
    return Buffer.from(`local-development-only:${purpose}`);
  }
  return createHmac('sha256', secret).update(purpose).digest();
}

const sign = (kind: Kind, id: string, version: number) =>
  createHmac('sha256', derivedKey('saliway-job-links-v1')).update(`${kind}|${id}|${version}`).digest('base64url');

export const makeCode = (kind: Kind, id: string, version: number) => `${id}.${version}.${sign(kind, id, version)}`;

/** The user id and link version, or null when the code is not ours. The caller also compares the version with the database. */
export function readCode(kind: Kind, code: unknown): { id: string; version: number } | null {
  if (typeof code !== 'string' || code.length > 200) return null;
  const [id, v, signature, rest] = code.split('.');
  if (rest !== undefined || !signature || !/^[0-9a-f-]{36}$/.test(id) || !/^\d{1,9}$/.test(v)) return null;
  const good = Buffer.from(sign(kind, id, Number(v)));
  const got = Buffer.from(signature);
  if (good.length !== got.length || !timingSafeEqual(good, got)) return null;
  return { id, version: Number(v) };
}

export const pageLink = (locale: AppLocale, id: string, version: number) =>
  `${siteHref(getPathname({ locale, href: '/jobs/page' }))}#k=${makeCode('page', id, version)}`;

/** Used by the one-click "unsubscribe" button of the email program. It can only stop the emails. */
export const stopLink = (id: string, version: number) =>
  `${siteHref('/api/jobs/stop')}?k=${makeCode('stop', id, version)}`;
