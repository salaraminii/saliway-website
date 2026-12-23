// Facts about each public page for search engines: the sitemap, the structured data and the share image. Server only.
import { PAGES, type AppPathname } from '@/i18n/routing';
import type { PhotoName } from './photos';

export type PageInfo = {
  /** The photo that stands for the page in the share image and in the structured data. */
  photo: PhotoName;
  /**
   * The day when the content of the page last changed for a reader (YYYY-MM-DD). Search engines trust it only if it is
   * true: change it together with the texts, not for a new color or a bug fix.
   */
  updated: string;
  /** The kind of page, in the words of schema.org. */
  type: 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ContactPage';
};

const INFO: Partial<Record<AppPathname, PageInfo>> = {
  '/': { photo: 'mind', updated: '2026-12-23', type: 'WebPage' },
  '/services': { photo: 'automation', updated: '2026-12-23', type: 'CollectionPage' },
  '/services/mapping': { photo: 'audit', updated: '2026-12-23', type: 'WebPage' },
  '/services/automation': { photo: 'automation', updated: '2026-12-23', type: 'WebPage' },
  '/services/training': { photo: 'training', updated: '2026-12-23', type: 'WebPage' },
  '/services/website': { photo: 'website', updated: '2026-12-23', type: 'WebPage' },
  '/services/chatbot': { photo: 'chatbot', updated: '2026-12-23', type: 'WebPage' },
  '/how-it-works': { photo: 'build', updated: '2026-12-23', type: 'WebPage' },
  '/about': { photo: 'vision', updated: '2026-12-23', type: 'AboutPage' },
  '/contact': { photo: 'talk', updated: '2026-12-23', type: 'ContactPage' },
  '/privacy': { photo: 'papers', updated: '2026-12-23', type: 'WebPage' },
};

/** Starting prices in SEK without VAT, in the order of SERVICE_PAGES (client decision 2026-12-22). None = included. The visible prices: services.prices in messages/. */
export const SERVICE_PRICES_SEK = [995, 2595, undefined, 3995, 2995];

/** Pages without their own facts (accounts, job matching) use the ones of the home page. */
export const pageInfo = (href: AppPathname): PageInfo => INFO[href] ?? INFO['/']!;

/** The file name of the share image: "/services/chatbot" -> "chatbot". */
export const shareName = (href: AppPathname): string => (INFO[href] && href !== '/' ? href.split('/').pop()! : 'saliway');

export const SHARE_PAGES = PAGES.map((href) => ({ href, name: shareName(href) }));
