import type { ReactNode } from 'react';
import type { PhotoName } from '@/lib/photos';
import Photo from './Photo';

/**
 * A navy band with a large photo on the right that runs into the navy, and the text on the left.
 * Phones: the photo is on top and runs down into the navy, and the text starts on its dark edge.
 */
export default function PhotoBand({
  photo,
  media,
  children,
  priority = false,
  decorative = false,
  size = 'page',
  className = '',
  labelledBy,
}: {
  photo?: PhotoName;
  /** Instead of photo: a picture with its own motion. */
  media?: ReactNode;
  children: ReactNode;
  priority?: boolean;
  decorative?: boolean;
  /** home: the hero of the home page. page: the top of another page. quote: one sentence between two sections. */
  size?: 'home' | 'page' | 'quote';
  className?: string;
  labelledBy?: string;
}) {
  // The home hero keeps room at the bottom for the demo that starts on its edge.
  const sizes = {
    home: 'pb-22 md:min-h-[600px] md:pt-14 md:pb-26 lg:min-h-[690px] lg:pt-14 lg:pb-38',
    page: 'pb-14 md:min-h-[420px] md:py-14 lg:min-h-[540px]',
    quote: 'pb-14 md:min-h-[400px] md:py-14 lg:min-h-[500px]',
  };
  // Width of the photo, and how far it runs into the navy (.photo-fade). The light in the home hero keeps its sharp edge.
  const photos = { home: 'md:w-[58%] md:[--fade:22%]', page: 'md:w-[54%] md:[--fade:52%] lg:w-[62%]', quote: 'md:w-[56%] lg:w-[62%]' };
  return (
    <section aria-labelledby={labelledBy} className={`lively on-dark relative isolate flex flex-col overflow-hidden bg-primary text-white md:block ${className}`}>
      <div className={`photo-fade ${media ? '' : 'shot shot-calm'} relative -z-10 aspect-[4/3] w-full md:absolute md:inset-y-0 md:right-0 md:aspect-auto ${photos[size]}`}>
        {media ?? (photo && <Photo name={photo} sizes="(min-width: 768px) 62vw, 100vw" priority={priority} decorative={decorative} />)}
      </div>
      <div className={`mx-auto flex w-full max-w-site flex-col justify-center px-5 lg:px-8 ${sizes[size]}`}>
        <div className="-mt-10 md:mt-0 md:max-w-[54%] lg:max-w-[58%]">{children}</div>
      </div>
    </section>
  );
}
