# Photos

Thirteen photos come from Unsplash and one from Pexels. On 2026-12-23 every photo page said that the photo is free to use ("Free to use under the Unsplash License", or "Free" with the [Pexels license](https://www.pexels.com/license/)). Both licenses allow commercial use and changes, and credit is not necessary. They do not cover the rights of people in a photo. For this reason no photo shows a person who can be recognised.

Google does not lower a page because its photos are also on other websites. Such a photo is only less likely to rank in Google Images. The photographer and the license of each photo are in the structured data of the pages (`lib/photo-credits.ts`).

| File in `public/images/photos` | Photographer | Page | Where |
|---|---|---|---|
| `ai-mind-blue-light.jpg` | Soheb Zaidi (@msohebzaidi) | https://unsplash.com/photos/CGmv3p0XAX8 | Home, hero |
| `ai-opportunity-audit.jpg` | Romain Dancre (@romaindancre) | https://unsplash.com/photos/doplSDELX7E | AI opportunity audit |
| `ai-automation-on-laptop.jpg` | Zac Gudakov (@zacgudakov) | https://unsplash.com/photos/LztTDLo71gc | AI automation |
| `ai-training-for-staff.jpg` | Карина Низаметдинова (@nizametdinova) | https://unsplash.com/photos/TtAHLsnbz3o | Training and handover |
| `website-design-sali-foods.jpg` | James McKinven (@jmckinven) | https://unsplash.com/photos/B3FwR-Hf9w8 | Website design. The screen shows our own work, Sali Foods |
| `ai-chatbot-sali-on-phone.jpg` | Ice Family (@ice_family) | https://unsplash.com/photos/fckPJQ8b6Ec | AI chatbot. The screen shows a real chat with Sali. `-tall` is another crop for the narrow frame on the home page |
| `first-call-by-the-window.jpg` | Christian Agbede (@chriscreations__) | https://unsplash.com/photos/fhTc9n1FHMM | Step 1 and Contact |
| `find-the-right-ai-task.jpg` | Startaê Team (@startaeteam) | https://unsplash.com/photos/7tXA8xwe4W4 | Step 2. Cut on the left, so that no face shows |
| `build-and-test-together.jpg` | X (@disruptxn) | https://unsplash.com/photos/BVr3XaBiWLU | Step 3 |
| `job-matching-on-phone.jpg` | Fotógrafo Samuel Cruz (@fotografosamuelcruz) | https://unsplash.com/photos/Y_Na-jI5z94 | Job matching |
| `man-at-desk-with-three-screens.jpg` | olia danilevich | https://www.pexels.com/photo/4974916/ | Call to action at the end of the pages |
| `receipts-and-papers.jpg` | Camilo Rueda López (@kozumel) | https://unsplash.com/photos/3CLPBgNuX40 | Services, quote |
| `hands-at-work-on-a-lathe.jpg` | Rebekah Blocker (@rebekahblocker) | https://unsplash.com/photos/yR6495ad5Y4 | About, quote |
| `people-in-blue-light.jpg` | Martin (@tintinburgh) | https://unsplash.com/photos/_GZqrVAFpAY | About, top |

## Changes to the photos

- Size: at most 2600 x 1733 pixels, sRGB, JPEG quality 86. `next/image` makes the smaller AVIF and WebP files.
- One grade for all: a black point, then the darkest tone becomes the brand navy (`out = navy + (255 - navy) * in`), and greens are calmer.
- `website-design-sali-foods.jpg`: our website for Sali Foods is on the screen, and the name of the maker of the laptop is removed.
- `ai-chatbot-sali-on-phone.jpg`: a real question and answer from Sali is on the screen. The light symbol (a speech bubble with a face) is our own drawing, and the blue is the brand blue.
- `man-at-desk-with-three-screens.jpg`: the hair is a little lighter, the wall is darker, and the name of the maker of the laptop is removed. The man is seen from behind.
- `salar-amini-founder-of-saliway.jpg` (in `public/images`): the founder photo with more wall on the left and right, so a wide frame does not cut the head. The person is not changed.

## Add or change a photo

1. Check the license on the page of the photo. Check that nobody can be recognised.
2. Give it the same grade and save it in `public/images/photos`.
3. Add it to `lib/photos.ts` and `lib/photo-credits.ts`, add the alt text to both files in `messages/` under `photos`, and add a line to the table above.
