// Personal links in the emails: they sign the person in without a code (app/api/account/route.ts). Server only.
// A link holds the user id, a version, the day it was made and a signature, so nothing secret is stored in the database.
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

/** A link that signs a person in works for 30 days. An old email that somebody else finds then opens nothing. */
export const PAGE_LINK_DAYS = 30;
const today = () => Math.floor(Date.now() / 86_400_000);

const sign = (kind: Kind, id: string, version: number, day: number) =>
  createHmac('sha256', derivedKey('saliway-job-links-v2')).update(`${kind}|${id}|${version}|${day}`).digest('base64url');

export const makeCode = (kind: Kind, id: string, version: number, day = today()) => `${id}.${version}.${day}.${sign(kind, id, version, day)}`;

/**
 * The user id and link version, or null when the code is not ours or too old. The caller also compares the version with
 * the database. A "stop" link never gets too old: stopping the emails must always work.
 */
export function readCode(kind: Kind, code: unknown): { id: string; version: number } | null {
  if (typeof code !== 'string' || code.length > 200) return null;
  if (kind === 'stop' && code.split('.').length === 3) return readOldStop(code);
  const [id, v, day, signature, rest] = code.split('.');
  if (rest !== undefined || !signature || !/^[0-9a-f-]{36}$/.test(id) || !/^\d{1,9}$/.test(v) || !/^\d{5}$/.test(day)) return null;
  const good = Buffer.from(sign(kind, id, Number(v), Number(day)));
  const got = Buffer.from(signature);
  if (good.length !== got.length || !timingSafeEqual(good, got)) return null;
  const age = today() - Number(day);
  if (kind === 'page' && (age < 0 || age > PAGE_LINK_DAYS)) return null;
  return { id, version: Number(v) };
}

/** "Stop" links from the emails of the first day (2026-12-23) had no day in them. */
function readOldStop(code: string): { id: string; version: number } | null {
  const [id, v, signature] = code.split('.');
  const good = Buffer.from(createHmac('sha256', derivedKey('saliway-job-links-v1')).update(`stop|${id}|${Number(v)}`).digest('base64url'));
  const got = Buffer.from(signature);
  return /^[0-9a-f-]{36}$/.test(id) && good.length === got.length && timingSafeEqual(good, got) ? { id, version: Number(v) } : null;
}

export const pageLink = (locale: AppLocale, id: string, version: number) =>
  `${siteHref(getPathname({ locale, href: '/jobs/page' }))}#k=${makeCode('page', id, version)}`;

/** Used by the one-click "unsubscribe" button of the email program. It can only stop the emails. */
export const stopLink = (id: string, version: number) =>
  `${siteHref('/api/jobs/stop')}?k=${makeCode('stop', id, version)}`;
