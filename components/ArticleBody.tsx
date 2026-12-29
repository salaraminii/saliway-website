import type { ReactNode } from 'react';
import { Lightbulb } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { routing, type AppPathname } from '@/i18n/routing';
import { findVisibleArticle, type Block } from '@/lib/articles/content';

// The text of one article (lib/articles/content.ts). Short paragraphs and lists, at most about 70 characters a line,
// so a long text stays easy to read (brand guide 8.5).

/** "**bold**" and "[text](href)". An internal href is a path of the site (/services/automation), so it follows the
    language; a link to an article that is not on the website yet is shown as plain text. */
function Inline({ text, newTab }: { text: string; newTab: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        const bold = part.match(/^\*\*([^*]+)\*\*$/);
        if (bold) return <strong key={i} className="font-semibold text-primary">{bold[1]}</strong>;
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (!link) return part;
        const [, label, href] = link;
        if (href.startsWith('/')) {
          const known = href in routing.pathnames;
          const hidden = href.startsWith('/articles/') && !findVisibleArticle(href.split('/')[2]);
          if (!known || hidden) return label;
          return (
            <Link key={i} href={href as AppPathname} className="link">
              {label}
            </Link>
          );
        }
        return (
          <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="link">
            {label}
            <span className="sr-only"> {newTab}</span>
          </a>
        );
      })}
    </>
  );
}

export default function ArticleBody({ blocks, newTab }: { blocks: Block[]; newTab: string }) {
  const out: ReactNode[] = blocks.map((b, i) => {
    switch (b.type) {
      case 'h2':
        return (
          <h2 key={i} id={b.id} className="type-h2 mt-14 scroll-mt-28 text-primary first:mt-0">
            <Inline text={b.text} newTab={newTab} />
          </h2>
        );
      case 'h3':
        return (
          <h3 key={i} className="type-h3 mt-8 text-primary">
            <Inline text={b.text} newTab={newTab} />
          </h3>
        );
      case 'p':
        return (
          <p key={i} className="mt-5">
            <Inline text={b.text} newTab={newTab} />
          </p>
        );
      case 'ul':
        return (
          <ul key={i} className="mt-5 list-disc space-y-2 pl-6 marker:text-secondary">
            {b.items.map((item, j) => (
              <li key={j} className="pl-1">
                <Inline text={item} newTab={newTab} />
              </li>
            ))}
          </ul>
        );
      case 'ol':
        return (
          <ol key={i} className="mt-5 list-decimal space-y-2 pl-6 marker:font-semibold marker:text-secondary">
            {b.items.map((item, j) => (
              <li key={j} className="pl-1">
                <Inline text={item} newTab={newTab} />
              </li>
            ))}
          </ol>
        );
      case 'note':
        return (
          <div key={i} className="card-highlight mt-8 flex gap-4 bg-bg p-6 first:mt-0">
            <Lightbulb size={24} strokeWidth={2} aria-hidden className="mt-0.5 shrink-0 text-accent" />
            <p className="type-body-lg text-primary">
              <Inline text={b.text} newTab={newTab} />
            </p>
          </div>
        );
    }
  });
  return <div className="type-body-lg text-ink">{out}</div>;
}
