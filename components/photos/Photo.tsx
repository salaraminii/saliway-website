import { getTranslations } from 'next-intl/server';
import type { PhotoName } from '@/lib/photos';
import PhotoImage from './PhotoImage';

/** PhotoImage with its alt text from messages/*.json. decorative: the text next to it already says the same thing. */
export default async function Photo({ name, decorative = false, ...props }: { name: PhotoName; sizes: string; priority?: boolean; decorative?: boolean }) {
  const t = await getTranslations('photos');
  return <PhotoImage name={name} alt={decorative ? '' : t(name)} {...props} />;
}
