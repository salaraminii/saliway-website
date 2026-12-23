// npm run build: builds the site twice, so the browser runs only our own scripts (docs/PROJECT-NOTES.md, "Security").
//
//   1. The first build makes the pages. Each page has some small scripts inside the HTML (Next.js needs them).
//   2. This file makes a hash of each script and gives the list to the second build (proxy.ts sends it with the page).
//   3. It checks that the pages of the second build have the same scripts. If not, it tries once more. If that does not
//      help either, it builds without the list: the site always works, only this one protection is weaker.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
// Where the finished pages are: on Vercel (it moves them), and on every other computer.
const PLACES = [
  { dir: join(ROOT, '.next/output/functions'), end: '.prerender-fallback.html' },
  { dir: join(ROOT, '.next/server/app'), end: '.html' },
];
const DIR = join(ROOT, 'node_modules/.cache/saliway');
const FILE = join(DIR, 'csp-hashes.json');
const id = process.env.VERCEL_GIT_COMMIT_SHA || `local-${Date.now().toString(36)}`;

function build(file) {
  const env = { ...process.env, SALIWAY_BUILD_ID: id, CSP_HASHES_FILE: file };
  const { status } = spawnSync(process.execPath, [join(ROOT, 'node_modules/next/dist/bin/next'), 'build'], { stdio: 'inherit', env });
  if (status !== 0) process.exit(status ?? 1);
}

/** The hashes of every script in the HTML that can run. Data blocks (JSON-LD) can't run. */
function hashesOf(html) {
  const list = new Set();
  for (const [, attributes, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=/.test(attributes) || /type="(?!module|text\/javascript)/.test(attributes)) continue;
    list.add(`sha256-${createHash('sha256').update(code).digest('base64')}`);
  }
  return [...list].sort();
}

/** { "/sv/about": ["sha256-…"] } */
function readHashes() {
  const out = {};
  for (const { dir, end } of PLACES) {
    if (Object.keys(out).length || !existsSync(dir)) continue;
    for (const name of readdirSync(dir, { recursive: true })) {
      const path = String(name).replaceAll('\\', '/');
      if (path.endsWith(end) && /^(sv|en)(\/|\.)/.test(path)) out[`/${path.slice(0, -end.length)}`] = hashesOf(readFileSync(join(dir, path), 'utf8'));
    }
  }
  return out;
}

const text = (hashes) => JSON.stringify(Object.fromEntries(Object.entries(hashes).sort()));

build('');
let hashes = readHashes();
mkdirSync(DIR, { recursive: true });
for (let attempt = 1; ; attempt += 1) {
  const pages = Object.keys(hashes).length;
  if (pages) {
    writeFileSync(FILE, text(hashes));
    build(FILE);
    const now = readHashes();
    if (text(now) === text(hashes)) {
      console.log(`\nSecurity policy: ${pages} pages, only our own scripts.`);
      break;
    }
    hashes = now;
  }
  if (!pages || attempt === 2) {
    console.warn(`\nWARNING: ${pages ? 'the scripts in the pages change with every build' : 'no finished pages found'}. The site works, but without the list of our own scripts.`);
    build('');
    break;
  }
}
