// Reads the article texts (content/articles/<id>.<locale>.md) at build time. Server only.
//
// The texts use a small part of Markdown, so every article looks the same and check:content can check every
// sentence:
//   ---                          front matter: title and description (meta description, card text)
//   title: ...
//   description: ...
//   ---
//   ## Heading                   section heading (also in the "In this article" list)
//   ### Heading                  sub-heading. Under the FAQ heading: one question
//   - item / 1. item             lists
//   > text                       the short answer box at the top
//   **bold**, [text](/services/automation), [text](https://...)
// The section whose heading is articles.faqTitle becomes the questions at the end (and FAQPage data).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AppLocale } from '@/i18n/routing';
import en from '@/messages/en.json';
import sv from '@/messages/sv.json';
import { ARTICLES, type ArticleId } from './registry';

export type Block =
  | { type: 'h2'; text: string; id: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'note'; text: string };

export type ArticleMeta = (typeof ARTICLES)[number];

export type Article = {
  meta: ArticleMeta;
  title: string;
  description: string;
  blocks: Block[];
  faq: { q: string; a: string }[];
  toc: { id: string; text: string }[];
  minutes: number;
};

const FAQ_TITLE = { sv: sv.articles.faqTitle, en: en.articles.faqTitle } as const;

/**
 * Articles on the website, newest first. Only approved ones, unless ARTICLE_PREVIEW=1 (local preview of drafts,
 * never set on Vercel).
 */
export function visibleArticles(): ArticleMeta[] {
  const preview = process.env.ARTICLE_PREVIEW === '1';
  return ARTICLES.filter((a) => a.approved || preview).sort((a, b) => b.published.localeCompare(a.published));
}

export function findVisibleArticle(id: string): ArticleMeta | undefined {
  return visibleArticles().find((a) => a.id === id);
}

/** Text without Markdown marks: "**a** [b](c)" -> "a b". */
export function plainText(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}

/** Heading id for the "In this article" links: "Vad är en webhook?" -> "vad-ar-en-webhook". */
function headingId(text: string): string {
  return plainText(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function frontMatter(raw: string): { data: Record<string, string>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) throw new Error('Article without front matter');
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { data, body: m[2] };
}

export function parseBlocks(body: string): Block[] {
  const blocks: Block[] = [];
  const lines = body.split(/\r?\n/);
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
    } else if (line.startsWith('## ')) {
      const text = line.slice(3).trim();
      blocks.push({ type: 'h2', text, id: headingId(text) });
      i++;
    } else if (line.startsWith('### ')) {
      blocks.push({ type: 'h3', text: line.slice(4).trim() });
      i++;
    } else if (/^- /.test(line) || /^\d+\. /.test(line)) {
      const ordered = /^\d+\. /.test(line);
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\d+\. /.test(lines[i].trim()) : /^- /.test(lines[i].trim()))) {
        items.push(lines[i].trim().replace(/^(- |\d+\. )/, ''));
        i++;
      }
      blocks.push({ type: ordered ? 'ol' : 'ul', items });
    } else if (line.startsWith('> ')) {
      const parts: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        parts.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'note', text: parts.join(' ').trim() });
    } else {
      const parts: string[] = [];
      while (i < lines.length && lines[i].trim() && !/^(#{2,3} |- |\d+\. |> )/.test(lines[i].trim())) {
        parts.push(lines[i].trim());
        i++;
      }
      blocks.push({ type: 'p', text: parts.join(' ') });
    }
  }
  return blocks;
}

export function loadArticle(meta: ArticleMeta, locale: AppLocale): Article {
  const raw = readFileSync(join(process.cwd(), 'content/articles', `${meta.id}.${locale}.md`), 'utf8');
  const { data, body } = frontMatter(raw);
  if (!data.title || !data.description) throw new Error(`Article ${meta.id}.${locale}: title or description missing`);
  const all = parseBlocks(body);

  // The FAQ section: from its heading to the next section heading.
  const start = all.findIndex((b) => b.type === 'h2' && b.text === FAQ_TITLE[locale]);
  const end = start < 0 ? -1 : all.findIndex((b, j) => j > start && b.type === 'h2');
  const faqBlocks = start < 0 ? [] : all.slice(start + 1, end < 0 ? undefined : end);
  const blocks = start < 0 ? all : [...all.slice(0, start), ...(end < 0 ? [] : all.slice(end))];

  const faq: Article['faq'] = [];
  for (const b of faqBlocks) {
    if (b.type === 'h3') faq.push({ q: b.text, a: '' });
    else if (b.type === 'p' && faq.length) {
      const last = faq[faq.length - 1];
      last.a = [last.a, plainText(b.text)].filter(Boolean).join(' ');
    }
  }

  const toc = blocks.flatMap((b) => (b.type === 'h2' ? [{ id: b.id, text: plainText(b.text) }] : []));
  if (faq.length) toc.push({ id: 'faq', text: FAQ_TITLE[locale] });

  const words = [data.title, body].join(' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return {
    meta,
    title: data.title,
    description: data.description,
    blocks,
    faq,
    toc,
    minutes: Math.max(1, Math.round(words / 200)),
  };
}

export type { ArticleId };
