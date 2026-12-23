// Brand guide 9.5: navy background, short orange bar on top, one key message in white, and a photo that runs into the navy.
// Maximum one per page.
import PhotoBand from '@/components/photos/PhotoBand';
import type { PhotoName } from '@/lib/photos';

export default function QuoteBlock({ text, photo }: { text: string; photo: PhotoName }) {
  return (
    <PhotoBand photo={photo} size="quote">
      <span aria-hidden className="block h-1.5 w-12 rounded-[3px] bg-accent" />
      <p className="type-section mt-6">{text}</p>
    </PhotoBand>
  );
}
