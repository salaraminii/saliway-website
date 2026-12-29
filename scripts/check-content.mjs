// Content and brand checks for the Saliway website.
//
//   npm run check:content              -> errors fail, open drafts/TBD are warnings
//   npm run check:content -- --prelaunch -> open drafts and [[TBD]] also fail
//
// Checks:
//  1. sv.json and en.json have the same keys.
//  2. Every text is copied word for word from the source files,
//     or it is registered in content/drafts.json.
//  3. Max 20 words per sentence, max 3 sentences per text (brief 13, brand guide 8.5).
//  4. No hype words (brand guide 8.6).
//  5. No "I" / "jag" in Saliway's voice: Saliway speaks as "we" / "vi" (brand guide 8.3, decision 2026-12-11).
//     Exceptions: the Visitor's own voice, Sali about itself, and Salar's own words in the founder card (2026-12-12).
//  6. No color outside the brand tokens (brand guide 4.1 + 4.2).
//  7. Open drafts and [[TBD]] markers.
//  8. Articles (content/articles, lib/articles/registry.ts): the same text rules, valid links, approval status.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import {
  ROOT, LOCALES, read, loadArticles, loadMessages, loadDrafts, findDraft, keyMatches, fragments, plain, normalize,
} from './content-lib.mjs';

const prelaunch = process.argv.includes('--prelaunch');
const errors = [];
const warnings = [];

const messages = loadMessages();
const drafts = loadDrafts();
const sourceText = normalize(read('assets/client-brief.md') + '\n' + read('assets/saliway-brand-guide.md'));

// 1. Same keys in both languages
const [a, b] = LOCALES.map((l) => new Set(Object.keys(messages[l])));
for (const k of a) if (!b.has(k)) errors.push(`Key only in sv: ${k}`);
for (const k of b) if (!a.has(k)) errors.push(`Key only in en: ${k}`);

const isTbd = (s) => s.includes('[[TBD');

// Brand guide 8.6
const HYPE = [
  'revolutionary', 'game-changer', 'game changer', 'magic', 'cutting-edge', 'unleash', 'supercharge', 'next-level',
  'revolutionerande', 'banbrytande', 'magisk', 'superenkelt', 'framtidssäkra',
];
// "I" / "jag" in Saliway's voice (brand guide 8.3)
const I_EN = /(^|[^\p{L}])(i|me|my|mine|myself|i'm|i'll|i've)(?=[^\p{L}]|$)/iu;
const I_SV = /(^|[^\p{L}])(jag|mig|min|mitt|mina|mej)(?=[^\p{L}]|$)/iu;
const usesI = (lang, text) => (lang === 'en' ? I_EN : I_SV).test(text);
const sentencesOf = (text) => plain(text).split(/(?<=[.!?])\s+/).filter(Boolean);
const wordsOf = (sentence) => sentence.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const lengthException = (key) => (drafts.lengthExceptions ?? []).some((e) => keyMatches(e.key, key));

let draftCount = 0;
let tbdCount = 0;
const openDrafts = new Set();

for (const lang of LOCALES) {
  for (const [key, value] of Object.entries(messages[lang])) {
    const id = `${lang}:${key}`;
    if (isTbd(value)) tbdCount++;

    // 2. Source or registered draft
    const draft = findDraft(drafts, key, lang);
    if (draft) {
      draftCount++;
      if (!draft.approved) openDrafts.add(`${draft.key} [${lang}]`);
    } else {
      for (const part of fragments(value)) {
        if (!sourceText.includes(normalize(part))) {
          errors.push(`Not in the source files and not a registered draft: ${id} -> "${part}"`);
        }
      }
    }

    // 3. Sentence and paragraph length
    if (!isTbd(value) && !lengthException(key)) {
      const sentences = plain(value).split(/(?<=[.!?])\s+/).filter(Boolean);
      if (sentences.length > 3) errors.push(`More than 3 sentences: ${id}`);
      for (const s of sentences) {
        const words = s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
        if (words.length > 20) errors.push(`Sentence has ${words.length} words (max 20): ${id} -> "${s}"`);
      }
    }

    // 4. Hype words (brand guide 8.6)
    const lower = value.toLowerCase();
    for (const w of HYPE) if (lower.includes(w)) errors.push(`Hype word "${w}": ${id}`);

    // 5. Saliway speaks as a team: "vi" / "we", never "jag" / "I".
    //    Allowed exceptions: the Visitor's own voice (consent box, FAQ questions, also on the service pages)
    //    and Sali about itself (chat.*).
    const visitorOrSali = /^(contact\.form\.consent|jobs\.form\.consent|account\.consent|contact\.faq\.items\.\d+\.q|services\.items\.\d+\.faq\.\d+\.q|chat\.|telegram\.|about\.founder\.text\.)/;
    if (!visitorOrSali.test(key) && usesI(lang, value)) {
      errors.push(`"I"/"jag" found (Saliway speaks as "we"/"vi"): ${id}`);
    }
  }
}

// Registered drafts that match no key
for (const d of drafts.items) {
  const used = d.langs.some((l) => Object.keys(messages[l]).some((k) => keyMatches(d.key, k)));
  if (!used) warnings.push(`Draft entry matches no text: ${d.key}`);
}

// 6. Colors: only the hex values listed in brand guide 4.1 and 4.2
const guide = read('assets/saliway-brand-guide.md');
const colorSection = guide.slice(guide.indexOf('## 4. Color'), guide.indexOf('### 4.3'));
const allowed = new Set([...colorSection.matchAll(/#[0-9A-Fa-f]{6}\b/g)].map((m) => m[0].toUpperCase()));
const allowedRgba = ['rgba(15, 27, 51, 0.06)']; // brand guide 6: optional shadow
// Brand guide 7.6: extra colors for the hero picture only (client decision 2026-12-12).
const heroSection = guide.slice(guide.indexOf('### 7.6'), guide.indexOf('## 8.'));
const heroAllowed = new Set([...heroSection.matchAll(/#[0-9A-Fa-f]{6}\b/g)].map((m) => m[0].toUpperCase()));
const HERO_FILE = 'components/HeroIllustration.tsx';

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (['.ts', '.tsx', '.css'].includes(extname(p))) out.push(p);
  }
  return out;
}
const codeFiles = ['app', 'components', 'lib'].flatMap((d) => {
  try { return walk(join(ROOT, d)); } catch { return []; }
});
for (const file of codeFiles) {
  const text = read(relative(ROOT, file));
  const rel = relative(ROOT, file).replaceAll('\\', '/');
  for (const m of text.matchAll(/#[0-9A-Fa-f]{3,8}\b/g)) {
    const hex = m[0].toUpperCase();
    if (allowed.has(hex) || (rel === HERO_FILE && heroAllowed.has(hex))) continue;
    errors.push(`Color ${m[0]} is not a brand token: ${rel}`);
  }
  for (const m of text.matchAll(/\b(rgba?|hsla?|oklch|oklab|lab|lch)\([^)]*\)/g)) {
    if (!allowedRgba.includes(m[0])) errors.push(`Color ${m[0]} is not a brand token: ${rel}`);
  }
}

// 8. Articles (client decision 2026-12-29)
const ARTICLES = await loadArticles();
const routingText = read('i18n/routing.ts');
const knownPaths = new Set(['/', ...[...routingText.matchAll(/^\s*'(\/[^']*)':/gm)].map((m) => m[1]), ...ARTICLES.map((a) => `/articles/${a.id}`)]);
const servicePages = new Set([...(routingText.match(/SERVICE_PAGES = \[([^\]]*)\]/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]));
const articlesWaiting = [];
const seen = new Set();
for (const a of ARTICLES) {
  for (const k of [a.id, a.slug.sv, a.slug.en]) {
    if (seen.has(k)) errors.push(`Article id or address used twice: ${k}`);
    seen.add(k);
  }
  if (!servicePages.has(a.service)) errors.push(`Article ${a.id}: service ${a.service} is not a service page`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.published)) errors.push(`Article ${a.id}: published must be YYYY-MM-DD`);
  if (!a.approved) articlesWaiting.push(a.id);
  for (const lang of LOCALES) {
    const rel = `content/articles/${a.id}.${lang}.md`;
    const id = `article ${a.id} [${lang}]`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug[lang])) errors.push(`${id}: address may only use a-z, 0-9 and -`);
    if (!existsSync(join(ROOT, rel))) { errors.push(`${id}: ${rel} is missing`); continue; }
    const text = read(rel);
    const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!fm) { errors.push(`${id}: front matter missing`); continue; }
    const data = Object.fromEntries(fm[1].split(/\r?\n/).map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
    if (!data.title) errors.push(`${id}: title missing`);
    if (!data.description) errors.push(`${id}: description missing`);
    if (data.title && data.title.length > 65) warnings.push(`${id}: title has ${data.title.length} characters (search results show about 60)`);
    if (data.description && (data.description.length < 70 || data.description.length > 160)) warnings.push(`${id}: description has ${data.description.length} characters (best 70-160)`);

    const faqTitle = messages[lang]['articles.faqTitle'];
    let inFaq = false;
    const units = [{ text: data.title ?? '', kind: 'title' }, { text: data.description ?? '', kind: 'text' }];
    for (const line of fm[2].split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
      if (line.startsWith('## ')) { inFaq = line.slice(3).trim() === faqTitle; units.push({ text: line.slice(3), kind: 'heading' }); }
      else if (line.startsWith('### ')) units.push({ text: line.slice(4), kind: inFaq ? 'question' : 'heading' });
      else units.push({ text: line.replace(/^(- |\d+\. |>\s?)/, ''), kind: 'text' });
    }
    // Paragraph lines are joined by the parser; here each source line is one paragraph, list item or box line.
    for (const u of units) {
      const shown = u.text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
        if (href.startsWith('/') ? !knownPaths.has(href) : !/^https:\/\//.test(href)) errors.push(`${id}: link "${href}" is not a page of the site or an https address`);
        return label;
      });
      const sentences = sentencesOf(shown);
      if (u.kind === 'text' && sentences.length > 3) errors.push(`${id}: more than 3 sentences in one paragraph -> "${shown.slice(0, 60)}..."`);
      for (const sentence of sentences) {
        const n = wordsOf(sentence).length;
        if (n > 20) errors.push(`${id}: sentence has ${n} words (max 20) -> "${sentence}"`);
      }
      for (const w of HYPE) if (shown.toLowerCase().includes(w)) errors.push(`${id}: hype word "${w}"`);
      if (u.kind !== 'question' && usesI(lang, shown)) errors.push(`${id}: "I"/"jag" found (Saliway speaks as "we"/"vi") -> "${shown.slice(0, 60)}"`);
    }
  }
}
// Articles waiting for approval are not on the website (lib/articles/content.ts), so they are only a warning.
if (articlesWaiting.length) warnings.push(`${articlesWaiting.length} article(s) waiting for approval, not on the website: ${articlesWaiting.join(', ')}`);

// 7. Report
const open = [...openDrafts];
if (open.length) (prelaunch ? errors : warnings).push(`${open.length} draft texts are not approved yet (see content/drafts-for-approval.md).`);
if (tbdCount) (prelaunch ? errors : warnings).push(`${tbdCount} texts still contain [[TBD]] markers.`);

console.log(`Texts checked: ${LOCALES.map((l) => `${l} ${Object.keys(messages[l]).length}`).join(', ')}`);
console.log(`Articles: ${ARTICLES.length}.`);
console.log(`Draft texts: ${draftCount}. Brand colors allowed: ${[...allowed].join(' ')}`);
for (const w of warnings) console.log(`WARN  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(errors.length ? `\n${errors.length} error(s).` : '\nAll checks passed.');
process.exit(errors.length ? 1 : 0);
