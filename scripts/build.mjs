// npm run build: builds the site twice, so the browser runs only our own scripts (docs/PROJECT-NOTES.md, "Security").
//
//   1. The first build makes the pages. Each page has some small scripts inside the HTML (Next.js needs them).
//   2. This file makes a hash of each script and gives the list to the second build (proxy.ts sends it with the page).
//   3. It checks that the pages of the second build have the same scripts. If not, it tries once more. If that does not
//      help either, it builds without the list: the site always works, only this one protection is weaker.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const PAGES = join(ROOT, '.next/server/app');
const DIR = join(ROOT, 'node_modules/.cache/saliway');
const FILE = join(DIR, 'csp-hashes.json');
const id = process.env.VERCEL_GIT_COMMIT_SHA || `local-${Date.now().toString(36)}`;

function build(file) {
  const env = { ...process.env, SALIWAY_BUILD_ID: id, CSP_HASHES_FILE: file };
  const { status } = spawnSync(process.execPath, [join(ROOT, 'node_modules/next/dist/bin/next'), 'build'], { stdio: 'inherit', env });
  if (status !== 0) process.exit(status ?? 1);
}

/** { "/sv/about": ["sha256-…"] }: every script in the HTML that can run. Data blocks (JSON-LD) can't run. */
function readHashes() {
  const out = {};
  for (const name of readdirSync(PAGES, { recursive: true })) {
    const path = String(name).replaceAll('\\', '/');
    if (!/^(sv|en)(\/.*)?\.html$/.test(path)) continue;
    const list = new Set();
    for (const [, attributes, code] of readFileSync(join(PAGES, path), 'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/\ssrc=/.test(attributes) || /type="(?!module|text\/javascript)/.test(attributes)) continue;
      list.add(`sha256-${createHash('sha256').update(code).digest('base64')}`);
    }
    out[`/${path.slice(0, -5)}`] = [...list].sort();
  }
  return JSON.stringify(Object.fromEntries(Object.entries(out).sort()));
}

build('');
if (process.env.VERCEL) {
  console.log('DEBUG adapter', process.env.NEXT_ADAPTER_PATH, 'cwd', ROOT);
  for (const dir of [join(ROOT, '.next'), join(ROOT, '.vercel'), '/vercel/output']) {
    let list = [];
    try { list = readdirSync(dir, { recursive: true }).map(String); } catch (e) { console.log('DEBUG', dir, e.code); }
    const html = list.filter((f) => f.endsWith('.html'));
    console.log('DEBUG', dir, list.length, 'files', html.length, 'html', html.slice(0, 12).join(' | '), '| about:', list.filter((f) => /about/.test(f)).slice(0, 12).join(' | '));
  }
}
let hashes = readHashes();
mkdirSync(DIR, { recursive: true });
for (let attempt = 1; ; attempt += 1) {
  writeFileSync(FILE, hashes);
  build(FILE);
  const now = readHashes();
  if (now === hashes) {
    console.log(`\nSecurity policy: ${Object.keys(JSON.parse(hashes)).length} pages, only our own scripts.`);
    break;
  }
  if (attempt === 2) {
    console.warn('\nWARNING: the scripts in the pages change with every build. The site is built without the list of scripts.');
    build('');
    break;
  }
  hashes = now;
}
