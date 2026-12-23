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
import { readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import {
  ROOT, LOCALES, read, loadMessages, loadDrafts, findDraft, keyMatches, fragments, plain, normalize,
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
    const hype = [
      'revolutionary', 'game-changer', 'game changer', 'magic', 'cutting-edge', 'unleash', 'supercharge', 'next-level',
      'revolutionerande', 'banbrytande', 'magisk', 'superenkelt', 'framtidssäkra',
    ];
    for (const w of hype) if (lower.includes(w)) errors.push(`Hype word "${w}": ${id}`);

    // 5. Saliway speaks as a team: "vi" / "we", never "jag" / "I".
    //    Allowed exceptions: the Visitor's own voice (consent box, FAQ questions, also on the service pages)
    //    and Sali about itself (chat.*).
    const visitorOrSali = /^(contact\.form\.consent|jobs\.form\.consent|account\.consent|contact\.faq\.items\.\d+\.q|services\.items\.\d+\.faq\.\d+\.q|chat\.|telegram\.|about\.founder\.text\.)/;
    const iEn = /(^|[^\p{L}])(i|me|my|mine|myself|i'm|i'll|i've)(?=[^\p{L}]|$)/iu;
    const iSv = /(^|[^\p{L}])(jag|mig|min|mitt|mina|mej)(?=[^\p{L}]|$)/iu;
    if (!visitorOrSali.test(key) && ((lang === 'en' && iEn.test(value)) || (lang === 'sv' && iSv.test(value)))) {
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

// 7. Report
const open = [...openDrafts];
if (open.length) (prelaunch ? errors : warnings).push(`${open.length} draft texts are not approved yet (see content/drafts-for-approval.md).`);
if (tbdCount) (prelaunch ? errors : warnings).push(`${tbdCount} texts still contain [[TBD]] markers.`);

console.log(`Texts checked: ${LOCALES.map((l) => `${l} ${Object.keys(messages[l]).length}`).join(', ')}`);
console.log(`Draft texts: ${draftCount}. Brand colors allowed: ${[...allowed].join(' ')}`);
for (const w of warnings) console.log(`WARN  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(errors.length ? `\n${errors.length} error(s).` : '\nAll checks passed.');
process.exit(errors.length ? 1 : 0);
