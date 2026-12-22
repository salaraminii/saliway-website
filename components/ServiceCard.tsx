import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { AppPathname } from '@/i18n/routing';
import ServiceArt from './illustrations/ServiceArt';

/** Pale panel behind each service picture: sky, mist, cream (client mock-up "Services", 2026-12-12), then sky again. */
export const SERVICE_TINTS = ['tint-sky', 'tint-mist', 'tint-cream', 'tint-sky', 'tint-mist'];

/** Compact service card: picture, name (the link; the whole card is clickable), summary, price line and "Read more". */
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
  /** Short price line, for example "Från 995 kr · 3 dagar" (client decision 2026-12-22). */
  price?: string;
  readMore: string;
}) {
  return (
    <li className="card-soft reveal group relative flex flex-col p-3 transition duration-200 hover:border-secondary motion-safe:hover:-translate-y-1">
      <div className={`rounded-[14px] px-4 py-4 ${SERVICE_TINTS[index]}`}>
        <ServiceArt index={index} className="mx-auto h-auto w-full max-w-[300px]" />
      </div>
      <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
        <h3 className="type-h3 text-primary">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-[20px] group-hover:text-secondary">
            {title}
          </Link>
        </h3>
        <p className="mt-2 flex-1">{summary}</p>
        {price && <p className="mt-4 font-semibold text-primary">{price}</p>}
        <span className="link mt-5 inline-flex items-center gap-2" aria-hidden>
          {readMore}
          <ArrowRight size={18} strokeWidth={2} />
        </span>
      </div>
    </li>
  );
}
