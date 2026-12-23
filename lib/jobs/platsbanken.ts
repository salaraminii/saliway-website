// Job ads from Platsbanken (Arbetsförmedlingen), through the open JobSearch API. Server only. No key is needed.
// API description: https://jobsearch.api.jobtechdev.se
import { clean } from './validate';
import type { JobFilters } from './types';

const API = () => process.env.JOBTECH_API_URL || 'https://jobsearch.api.jobtechdev.se';
const PER_SEARCH = 50;

/** Only the parts we use. A full answer is about 15 KB per ad. */
const FIELDS =
  'hits{id,headline,application_deadline,webpage_url,publication_date,description{text},employer{name},' +
  'workplace_address{municipality,city},working_hours_type{label},employment_type{label},' +
  'experience_required,driving_license_required}';

export type Ad = {
  id: string;
  headline: string;
  employer: string;
  municipality: string;
  city: string;
  hours: string;
  employment: string;
  experienceRequired: boolean;
  licenceRequired: boolean;
  text: string;
  deadline: string | null;
  published: string;
  url: string;
};

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw => (v && typeof v === 'object' ? (v as Raw) : {});

export function toAd(raw: unknown): Ad | null {
  const h = obj(raw);
  const id = clean(String(h.id ?? ''), 100);
  const headline = clean(h.headline, 200);
  const url = clean(h.webpage_url, 500) || `https://arbetsformedlingen.se/platsbanken/annonser/${encodeURIComponent(id)}`;
  if (!id || !headline || !url.startsWith('https://')) return null;
  const place = obj(h.workplace_address);
  const deadline = clean(h.application_deadline, 10);
  return {
    id,
    headline,
    employer: clean(obj(h.employer).name, 120),
    municipality: clean(place.municipality, 60),
    city: clean(place.city, 60),
    hours: clean(obj(h.working_hours_type).label, 40),
    employment: clean(obj(h.employment_type).label, 80),
    experienceRequired: h.experience_required === true,
    licenceRequired: h.driving_license_required === true,
    text: clean(obj(h.description).text, 20_000),
    deadline: /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : null,
    published: clean(h.publication_date, 25),
    url,
  };
}

async function search(params: URLSearchParams): Promise<Ad[]> {
  const url = `${API()}/search?${params}`;
  const get = (fields: boolean) =>
    fetch(url, {
      headers: {
        accept: 'application/json',
        // A title of several words must match all of its words.
        'x-feature-freetext-bool-method': 'and',
        ...(fields ? { 'X-Fields': FIELDS } : {}),
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    });
  let res = await get(true);
  // If the API ever changes its field names, the search still works with the full answer.
  if (res.status === 400) res = await get(false);
  if (!res.ok) throw new Error(`Platsbanken answered ${res.status}`);
  const hits = obj(await res.json()).hits;
  return Array.isArray(hits) ? hits.map(toAd).filter((a): a is Ad => a !== null) : [];
}

const same = (a: string, b: string) => a.localeCompare(b, 'sv', { sensitivity: 'accent' }) === 0;

/** Hard rules: an ad that breaks one of them never goes to the AI. */
export function fits(ad: Ad, f: JobFilters, remoteSearch: boolean, today: string): boolean {
  if (ad.deadline && ad.deadline < today) return false;
  if (!f.licence && ad.licenceRequired) return false;
  if (f.noExperience && ad.experienceRequired) return false;
  if (f.worktime === 'full' && ad.hours === 'Deltid') return false;
  if (f.worktime === 'part' && ad.hours === 'Heltid') return false;
  if (!remoteSearch && f.towns.length && !f.towns.some((t) => same(t, ad.municipality) || same(t, ad.city))) return false;
  return true;
}

/** New ads for these titles and filters, without duplicates. The titles take turns (newest ad first), so a common title does not push out the others. */
export async function findAds(titles: string[], f: JobFilters, sinceMinutes: number, today: string): Promise<Ad[]> {
  const found = new Set<string>();
  const perTitle: Ad[][] = [];
  const failures: unknown[] = [];
  let searches = 0;
  for (const title of titles) {
    const mine: Ad[] = [];
    perTitle.push(mine);
    for (const remote of f.remote ? [false, true] : [false]) {
      const params = new URLSearchParams({
        q: title,
        'published-after': String(Math.max(60, Math.round(sinceMinutes))),
        sort: 'pubdate-desc',
        limit: String(PER_SEARCH),
      });
      if (remote) params.set('remote', 'true');
      else for (const region of f.regions) params.append('region', region);
      searches++;
      try {
        for (const ad of await search(params)) {
          if (found.has(ad.id) || !fits(ad, f, remote, today)) continue;
          found.add(ad.id);
          mine.push(ad);
        }
      } catch (err) {
        failures.push(err);
      }
    }
  }
  // One failed search is acceptable. If all fail, the run fails and is tried again the next day with a longer window.
  if (searches > 0 && failures.length === searches) throw failures[0];
  if (failures.length) console.warn(`[jobs] ${failures.length} of ${searches} searches failed`);
  for (const mine of perTitle) mine.sort((a, b) => b.published.localeCompare(a.published));
  const longest = Math.max(0, ...perTitle.map((mine) => mine.length));
  return Array.from({ length: longest }, (_, i) => perTitle.flatMap((mine) => mine.slice(i, i + 1))).flat();
}
