'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import PhotoImage from '@/components/photos/PhotoImage';
import { Link } from '@/i18n/navigation';
import type { AppPathname } from '@/i18n/routing';
import type { PhotoName } from '@/lib/photos';

export type ServiceRow = { href: AppPathname; title: string; summary: string; price: string; photo: PhotoName };

/** The price list with one large photo that follows the row under the pointer or the keyboard. Phones: a photo per row. */
export default function ServiceList({ rows, className = '' }: { rows: ServiceRow[]; className?: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className={`grid gap-x-14 lg:grid-cols-[minmax(0,1fr)_460px] ${className}`}>
      <ul className="border-b border-line">
        {rows.map((row, i) => (
          <li key={row.title} className="lively border-t border-line" onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}>
            <Link href={row.href} className="group grid grid-cols-[96px_minmax(0,1fr)] gap-x-5 py-5 sm:grid-cols-[168px_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_24px] lg:gap-x-8 lg:py-6">
              <span className="shot relative block aspect-square rounded-control sm:aspect-[4/3] lg:hidden">
                <PhotoImage name={row.photo} alt="" sizes="168px" />
              </span>
              <span>
                <span className="flex flex-col gap-x-6 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between">
                  <span className="lively-title type-h3 text-primary transition-colors group-hover:text-secondary">{row.title}</span>
                  <span className="font-bold text-primary">{row.price}</span>
                </span>
                <span className="mt-1.5 block max-w-[52ch]">{row.summary}</span>
              </span>
              <ArrowRight size={20} strokeWidth={2} className="lively-arrow hidden self-center text-secondary lg:block" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <div aria-hidden className="relative hidden min-h-[560px] overflow-hidden rounded-card bg-primary lg:block">
        {rows.map((row, i) => (
          <div key={row.photo} data-on={i === active} className={`shot shot-switch absolute inset-0 transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-0'}`}>
            <PhotoImage name={row.photo} alt="" sizes="460px" tall />
          </div>
        ))}
      </div>
    </div>
  );
}
