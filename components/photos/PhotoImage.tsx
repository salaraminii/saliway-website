import Image from 'next/image';
import { PHOTOS, type PhotoName } from '@/lib/photos';

/** A real photo that fills its frame. The frame (a parent with position and size) decides the crop. */
export default function PhotoImage({
  name,
  alt,
  sizes,
  priority = false,
}: {
  name: PhotoName;
  alt: string;
  sizes: string;
  /** Only for a photo at the top of a page. */
  priority?: boolean;
}) {
  const { src, position } = PHOTOS[name];
  return <Image src={src} alt={alt} fill sizes={sizes} preload={priority} className="object-cover" style={{ objectPosition: position }} />;
}
