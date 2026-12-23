import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import Photo from './Photo';

/** The end of a page: the question on blue, next to a photo of the work it is about. */
export default function CtaBand({ id, title, text, button }: { id: string; title: ReactNode; text: string; button: string }) {
  return (
    <section aria-labelledby={id} className="lively on-blue grid bg-secondary text-white md:grid-cols-[minmax(0,1fr)_52%]">
      <div className="self-center px-5 py-14 md:pr-10 lg:py-20 lg:pr-14 lg:pl-[max(2rem,calc((100%/0.48-1200px)/2+2rem))]">
        <h2 id={id} className="type-section">
          {title}
        </h2>
        <p className="type-body-lg mt-4 max-w-[40ch]">{text}</p>
        <Link href="/contact" className="btn-light mt-8">
          {button}
        </Link>
      </div>
      <div className="shot relative order-first aspect-[16/10] overflow-hidden md:order-none md:aspect-auto md:min-h-[460px]">
        <Photo name="desk" sizes="(min-width: 768px) 52vw, 100vw" />
      </div>
    </section>
  );
}
