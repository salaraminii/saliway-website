// Who took each photo. Server only: used in the structured data, so search engines show the photographer and the license
// next to our copy of the photo. The same list for people, with the changes that we made: docs/PHOTOS.md.
import type { PhotoName } from './photos';

type Credit = { by: string; page: string; from: 'Unsplash' | 'Pexels' };

export const LICENSES = { Unsplash: 'https://unsplash.com/license', Pexels: 'https://www.pexels.com/license/' } as const;

export const PHOTO_CREDITS: Record<PhotoName, Credit> = {
  mind: { by: 'Soheb Zaidi', page: 'https://unsplash.com/photos/CGmv3p0XAX8', from: 'Unsplash' },
  audit: { by: 'Romain Dancre', page: 'https://unsplash.com/photos/doplSDELX7E', from: 'Unsplash' },
  automation: { by: 'Zac Gudakov', page: 'https://unsplash.com/photos/LztTDLo71gc', from: 'Unsplash' },
  training: { by: 'Карина Низаметдинова', page: 'https://unsplash.com/photos/TtAHLsnbz3o', from: 'Unsplash' },
  website: { by: 'James McKinven', page: 'https://unsplash.com/photos/B3FwR-Hf9w8', from: 'Unsplash' },
  chatbot: { by: 'Ice Family', page: 'https://unsplash.com/photos/fckPJQ8b6Ec', from: 'Unsplash' },
  talk: { by: 'Christian Agbede', page: 'https://unsplash.com/photos/fhTc9n1FHMM', from: 'Unsplash' },
  find: { by: 'Startaê Team', page: 'https://unsplash.com/photos/7tXA8xwe4W4', from: 'Unsplash' },
  build: { by: 'X', page: 'https://unsplash.com/photos/BVr3XaBiWLU', from: 'Unsplash' },
  jobs: { by: 'Fotógrafo Samuel Cruz', page: 'https://unsplash.com/photos/Y_Na-jI5z94', from: 'Unsplash' },
  desk: { by: 'olia danilevich', page: 'https://www.pexels.com/photo/4974916/', from: 'Pexels' },
  papers: { by: 'Camilo Rueda López', page: 'https://unsplash.com/photos/3CLPBgNuX40', from: 'Unsplash' },
  craft: { by: 'Rebekah Blocker', page: 'https://unsplash.com/photos/yR6495ad5Y4', from: 'Unsplash' },
  vision: { by: 'Martin', page: 'https://unsplash.com/photos/_GZqrVAFpAY', from: 'Unsplash' },
};
