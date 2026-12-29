// Shared helpers for the content scripts. No dependencies.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const LOCALES = ['sv', 'en'];

/**
 * The article list (lib/articles/registry.ts). Node reads the TypeScript file directly; its note that package.json
 * has no "type" is hidden, because the file is meant for Next.js too.
 */
export async function loadArticles() {
  const emit = process.emitWarning;
  process.emitWarning = (warning, ...rest) => {
    if (String(rest[0]?.code ?? rest[1] ?? '').includes('MODULE_TYPELESS_PACKAGE_JSON')) return;
    emit.call(process, warning, ...rest);
  };
  try {
    return (await import(pathToFileURL(join(ROOT, 'lib/articles/registry.ts')).href)).ARTICLES;
  } finally {
    process.emitWarning = emit;
  }
}

export const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');
export const readJson = (rel) => JSON.parse(read(rel));

/** Flattens nested messages to { "a.b.0.c": "text" }. */
export function flatten(value, prefix = '', out = {}) {
  if (typeof value === 'string') {
    out[prefix] = value;
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => flatten(v, prefix ? `${prefix}.${i}` : String(i), out));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  }
  return out;
}

export function loadMessages() {
  return Object.fromEntries(LOCALES.map((l) => [l, flatten(readJson(`messages/${l}.json`))]));
}

/** '*' matches exactly one key segment. */
export function keyMatches(pattern, key) {
  const p = pattern.split('.');
  const k = key.split('.');
  return p.length === k.length && p.every((seg, i) => seg === '*' || seg === k[i]);
}

export function loadDrafts() {
  return readJson('content/drafts.json');
}

export function findDraft(drafts, key, lang) {
  return drafts.items.find((d) => d.langs.includes(lang) && keyMatches(d.key, key));
}

/** Text without ICU placeholders and rich-text tags, split into checkable parts. */
export function fragments(str) {
  return str
    .replace(/<\/?[a-z]+>/gi, '\u0000')
    .split(/\{[^}]+\}|\u0000/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

export function plain(str) {
  return str.replace(/<\/?[a-z]+>/gi, '').replace(/\{[^}]+\}/g, '').trim();
}

export const normalize = (s) =>
  s.replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
