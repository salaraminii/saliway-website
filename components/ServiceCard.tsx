import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { AppPathname } from '@/i18n/routing';
import { SERVICE_PHOTOS } from '@/lib/photos';
import Photo from './photos/Photo';

/** Compact service card: photo, name (the link; the whole card is clickable), summary, price line and "Read more". */
export default function ServiceCard({
  index,
  href,
  title,
  summary,
  price,
  readMore,
}: {
  index: number;
  href: AppPathname;
  title: string;
  summary: string;
  /** Short price line, for example "Från 995 kr" (client decision 2026-12-22). */
  price?: string;
  readMore: string;
}) {
  return (
    <li className="lively card-soft reveal group relative flex flex-col overflow-hidden transition duration-200 hover:border-secondary motion-safe:hover:-translate-y-1">
      <div className="shot relative aspect-[16/10] bg-primary">
        <Photo name={SERVICE_PHOTOS[index]} sizes="(min-width: 1024px) 280px, (min-width: 768px) 50vw, 100vw" decorative />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="lively-title type-h3 text-primary">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-[20px] group-hover:text-secondary">
            {title}
          </Link>
        </h3>
        <p className="mt-2 flex-1">{summary}</p>
        {price && <p className="mt-4 font-semibold text-primary">{price}</p>}
        <span className="link mt-5 inline-flex items-center gap-2" aria-hidden>
          {readMore}
          <ArrowRight size={18} strokeWidth={2} className="lively-arrow" />
        </span>
      </div>
    </li>
  );
}
