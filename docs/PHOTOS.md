# Photos

All photos come from Unsplash. Every photo page said "Free to use under the Unsplash License" on 2026-12-23: free for commercial use, credit not necessary, changes allowed. The license does not cover the rights of people in a photo. For this reason no photo shows a person who can be recognised.

| File in `public/images/photos` | Photographer | Page | Where |
|---|---|---|---|
| `mind.jpg` | Soheb Zaidi (@msohebzaidi) | https://unsplash.com/photos/CGmv3p0XAX8 | Home, hero |
| `audit.jpg` | Romain Dancre (@romaindancre) | https://unsplash.com/photos/doplSDELX7E | AI opportunity audit |
| `automation.jpg` | Zac Gudakov (@zacgudakov) | https://unsplash.com/photos/LztTDLo71gc | AI automation |
| `training.jpg` | Карина Низаметдинова (@nizametdinova) | https://unsplash.com/photos/TtAHLsnbz3o | Training and handover |
| `website.jpg` | James McKinven (@jmckinven) | https://unsplash.com/photos/B3FwR-Hf9w8 | Website design. The screen shows our own work, Sali Foods |
| `chatbot.jpg` | Kelly Sikkema (@kellysikkema) | https://unsplash.com/photos/ikAlhV_zCHo | AI chatbot. The screen shows a real chat with Sali |
| `talk.jpg` | Christian Agbede (@chriscreations__) | https://unsplash.com/photos/fhTc9n1FHMM | Step 1 and Contact |
| `find.jpg` | Startaê Team (@startaeteam) | https://unsplash.com/photos/7tXA8xwe4W4 | Step 2. Cut on the left, so that no face shows |
| `build.jpg` | X (@disruptxn) | https://unsplash.com/photos/BVr3XaBiWLU | Step 3 |
| `jobs.jpg` | Fotógrafo Samuel Cruz (@fotografosamuelcruz) | https://unsplash.com/photos/Y_Na-jI5z94 | Job matching |
| `desk.jpg` | t Penguin (@tpenguin) | https://unsplash.com/photos/BJHESX8uBS8 | Call to action at the end of the pages |
| `papers.jpg` | Camilo Rueda López (@kozumel) | https://unsplash.com/photos/3CLPBgNuX40 | Services, quote |
| `craft.jpg` | Rebekah Blocker (@rebekahblocker) | https://unsplash.com/photos/yR6495ad5Y4 | About, quote |
| `vision.jpg` | Martin (@tintinburgh) | https://unsplash.com/photos/_GZqrVAFpAY | About, top |

## Changes to the photos

- Size: at most 2600 x 1733 pixels, sRGB, JPEG quality 86. `next/image` makes the smaller AVIF and WebP files.
- One grade for all: a black point, then the darkest tone becomes the brand navy (`out = navy + (255 - navy) * in`), and greens are calmer.
- `website.jpg`: our website for Sali Foods is on the screen, and the name of the maker of the laptop is removed.
- `chatbot.jpg`: a real question and answer from Sali is on the screen.

## Add or change a photo

1. Check the license on the page of the photo. Check that nobody can be recognised.
2. Give it the same grade and save it in `public/images/photos`.
3. Add it to `lib/photos.ts`, add the alt text to both files in `messages/` under `photos`, and add a line to the table above.
