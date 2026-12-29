import { ArrowRight, BookOpen } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { AppPathname } from '@/i18n/routing';

/** Date in the page's language, for example "29 december 2026" / "29 December 2026". */
export function articleDate(date: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'sv' ? 'sv-SE' : 'en-GB', { dateStyle: 'long', timeZone: 'Europe/Stockholm' }).format(
    new Date(`${date}T12:00:00Z`),
  );
}

/** One article in a list: title (the link; the whole card is clickable), description, date and reading time. */
export default function ArticleCard({
  href,
  title,
  description,
  meta,
  readMore,
  headingLevel = 2,
}: {
  href: AppPathname;
  title: string;
  description: string;
  /** "29 december 2026 · 6 minuters läsning" */
  meta: string;
  readMore: string;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="card-soft group relative flex h-full flex-col p-6 transition-shadow hover:shadow-lg">
      <span className="flex h-11 w-11 items-center justify-center rounded-full tint-sky text-secondary">
        <BookOpen size={22} strokeWidth={2} aria-hidden />
      </span>
      <p className="type-small mt-5 text-muted">{meta}</p>
      <Heading className="type-h3 mt-2 text-primary">
        <Link href={href} className="after:absolute after:inset-0 after:rounded-[inherit] after:content-[''] group-hover:text-secondary">
          {title}
        </Link>
      </Heading>
      <p className="mt-3 flex-1">{description}</p>
      <span aria-hidden className="link mt-5 inline-flex items-center gap-2 self-start">
        {readMore}
        <ArrowRight size={18} strokeWidth={2} />
      </span>
    </article>
  );
}
