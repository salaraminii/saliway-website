import Photo from '@/components/photos/Photo';
import PhotoImage from '@/components/photos/PhotoImage';
import PointerDrift from './PointerDrift';

/**
 * The photo in the hero: a person whose head is a shape of light. The light gets brighter and darker, as in a thought:
 * once when the page opens, and again while the pointer is over the hero (.mind-light in globals.css).
 */
export default function MindPhoto() {
  const sizes = '(min-width: 768px) 75vw, 113vw';
  return (
    <PointerDrift>
      <div className="mind">
        <div className="mind-frame">
          <Photo name="mind" sizes={sizes} priority />
          <div aria-hidden className="mind-light">
            <PhotoImage name="mind" alt="" sizes={sizes} />
          </div>
        </div>
      </div>
    </PointerDrift>
  );
}
