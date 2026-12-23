import Image from 'next/image';
import { PHOTOS, type PhotoName } from '@/lib/photos';

/** A real photo that fills its frame. The frame (a parent with position and size) decides the crop. */
export default function PhotoImage({
  name,
  alt,
  sizes,
  priority = false,
  tall = false,
}: {
  name: PhotoName;
  alt: string;
  sizes: string;
  /** Only for a photo at the top of a page. */
  priority?: boolean;
  /** For a narrow, high frame: uses the tall version of the photo, if there is one. */
  tall?: boolean;
}) {
  const photo = PHOTOS[name];
  const { position } = photo;
  return <Image src={tall && 'tall' in photo ? photo.tall : photo.src} alt={alt} fill sizes={sizes} preload={priority} fetchPriority={priority ? 'high' : undefined} className="object-cover" style={{ objectPosition: position }} />;
}
