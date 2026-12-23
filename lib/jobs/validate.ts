// Checks everything that comes from the browser or from the AI before it is used or stored.
import { EXPLAIN_LANGS, JOB_LIMITS as L, REGIONS, WORKTIMES, type ExplainLang, type JobFilters, type JobProfile, type Worktime } from './types';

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
  return {
    titles: cleanList(p.titles, L.titles, L.title),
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

export function parseLang(v: unknown): ExplainLang | null {
  return EXPLAIN_LANGS.includes(v as ExplainLang) ? (v as ExplainLang) : null;
}

export function parseEmail(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const email = v.trim().toLowerCase();
  if (email.length > L.email || !/^[^\s@<>()",;:\\[\]]+@[^\s@<>()",;:\\[\]]+\.[a-z0-9-]{2,}$/i.test(email)) return null;
  return email;
}
