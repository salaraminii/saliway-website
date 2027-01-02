// The articles (client decision 2026-12-29: one article a week, in Swedish and English, written by Saliway,
// approved by the client before it is published). Plain data only: i18n/routing.ts and scripts/check-content.mjs
// read this file, so it imports nothing (an import from i18n/routing.ts would also make the types circular).
//
// Each article has two text files: content/articles/<id>.sv.md and content/articles/<id>.en.md.
// An article is on the website only when `approved` is true. Only the client approves an article: never set it
// yourself. Set `published` to the day the article goes live, and `updated` when an approved text changes.
export type ArticleEntry = {
  /** Internal name, used in the internal path /articles/<id>. Never change it after publishing. */
  id: string;
  /** The address of the article in each language. Never change it after publishing. */
  slug: { sv: string; en: string };
  /** Day the article goes live, YYYY-MM-DD. */
  published: string;
  /** Day an approved text last changed, YYYY-MM-DD. */
  updated?: string;
  /** The service page the article leads to, one of SERVICE_PAGES in i18n/routing.ts (checked by check:content). */
  service: `/services/${string}`;
  approved: boolean;
  /** Why the text may be published: the client's approval, with the date. */
  basis: string;
};

export const ARTICLES = [
  {
    id: 'webhook',
    slug: { sv: 'vad-ar-en-webhook', en: 'what-is-a-webhook' },
    published: '2026-12-29',
    updated: '2027-01-02',
    service: '/services/automation',
    approved: true,
    basis: 'First article (client decision 2026-12-29: topic "webhook"). Client approved both texts on 2026-12-29 (answer: "yes i do"). Client request 2027-01-02: the assistant is called Sewa, and no customer size in the description.',
  },
  {
    id: 'crm',
    slug: { sv: 'crm-och-automatisering', en: 'crm-automation' },
    published: '2027-01-02',
    service: '/services/automation',
    approved: true,
    basis: 'Second article (client decision 2026-12-29: topic "CRM and automation"). Client approved both texts on 2027-01-02 (answer: "yes").',
  },
] as const satisfies readonly ArticleEntry[];

export type ArticleId = (typeof ARTICLES)[number]['id'];
