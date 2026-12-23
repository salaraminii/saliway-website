// Checks everything that comes from the browser or from the AI before it is used or stored.
import { JOB_LIMITS as L, REGIONS, WORKTIMES, type JobFilters, type JobProfile, type OwnSearch, type Worktime } from './types';

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : {});

/** One line of plain text, without control characters. */
export function clean(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max).trim();
}

export function cleanList(v: unknown, maxItems: number, maxChars: number): string[] {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of v) {
    const text = clean(item, maxChars);
    const key = text.toLowerCase();
    if (!text || seen.has(key)) continue;
    seen.add(key);
    out.push(text);
    if (out.length === maxItems) break;
  }
  return out;
}

export function parseProfile(v: unknown): JobProfile {
  const p = obj(v);
  const years = Number(p.experienceYears);
  const titles = cleanList(p.titles, L.titles, L.title);
  const chosen = new Set(titles.map((t) => t.toLowerCase()));
  const changedAt = clean(p.changedAt, 30);
  return {
    titles,
    ownTitles: cleanList(p.ownTitles, L.titles + L.ownTitles, L.title)
      .filter((t) => !chosen.has(t.toLowerCase()))
      .slice(0, L.ownTitles),
    changedAt: Number.isNaN(Date.parse(changedAt)) ? '' : changedAt,
    goal: clean(p.goal, L.goal),
    summary: clean(p.summary, L.summary),
    skills: cleanList(p.skills, L.list, L.item),
    education: cleanList(p.education, 8, L.item),
    certificates: cleanList(p.certificates, 12, L.item),
    languages: cleanList(p.languages, 10, L.item),
    experienceYears: Number.isFinite(years) ? Math.min(60, Math.max(0, Math.round(years))) : 0,
  };
}

const CODES = new Set(REGIONS.map(([code]) => code));

export function parseFilters(v: unknown): JobFilters {
  const f = obj(v);
  return {
    regions: cleanList(f.regions, REGIONS.length, 2).filter((c) => CODES.has(c)),
    towns: cleanList(f.towns, L.towns, 40),
    remote: f.remote === true,
    worktime: WORKTIMES.includes(f.worktime as Worktime) ? (f.worktime as Worktime) : 'any',
    licence: f.licence === true,
    noExperience: f.noExperience === true,
  };
}

/** The search of a person without a CV. Null when there is no job title. */
export function parseOwnSearch(v: unknown): OwnSearch | null {
  const s = obj(v);
  const titles = cleanList(s.titles, L.ownTitles, L.title);
  return titles.length ? { titles, filters: parseFilters(s.filters) } : null;
}

/** True when the search itself is different: job titles or filters, not for example skills. */
export function searchChanged(a: { profile: JobProfile; filters: JobFilters }, b: { profile: JobProfile; filters: JobFilters }): boolean {
  const key = (s: typeof a) => {
    const f = s.filters;
    const list = (v: string[]) => v.map((x) => x.toLowerCase()).sort();
    return JSON.stringify([
      list([...s.profile.titles, ...s.profile.ownTitles]), s.profile.goal, list(f.regions), list(f.towns), f.remote, f.worktime, f.licence, f.noExperience,
    ]);
  };
  return key(a) !== key(b);
}

/** A real day (YYYY-MM-DD) between 2020 and tomorrow, or null. */
export function parseDay(v: unknown): string | null {
  if (typeof v !== 'string' || !/^20[2-9]\d-\d{2}-\d{2}$/.test(v)) return null;
  const time = Date.parse(`${v}T12:00:00Z`);
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== v) return null;
  return time < Date.now() + 86_400_000 ? v : null;
}

/** Text of several lines, without other control characters. */
export function cleanText(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').trim().slice(0, max).trim();
}

export function parseEmail(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const email = v.trim().toLowerCase();
  if (email.length > L.email || !/^[^\s@<>()",;:\\[\]]+@[^\s@<>()",;:\\[\]]+\.[a-z0-9-]{2,}$/i.test(email)) return null;
  return email;
}
