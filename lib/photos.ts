// The real photos on the site (client request 2026-12-23: real photos of the work, no drawings).
// The photographers are listed in docs/PHOTOS.md. The alt texts are in messages/*.json under "photos".
// The file names say what the photo shows, because search engines read them (docs/PROJECT-NOTES.md, "Search engines").
// Every photo has the same grade: its darkest tones are the brand navy (#0F1B33), so a photo runs into a navy section
// without a visible edge.
// No photo shows a person who can be recognised: that needs the person's consent (lag 1978:800 om namn och bild i reklam).
export const PHOTOS = {
  mind: { src: '/images/photos/ai-mind-blue-light.jpg', position: '0% 50%' },
  audit: { src: '/images/photos/ai-opportunity-audit.jpg', position: '55% 50%' },
  automation: { src: '/images/photos/ai-automation-on-laptop.jpg', position: '55% 60%' },
  training: { src: '/images/photos/ai-training-for-staff.jpg', position: '62% 50%' },
  website: { src: '/images/photos/website-design-sali-foods.jpg', position: '50% 50%' },
  chatbot: { src: '/images/photos/ai-chatbot-sali-on-phone.jpg', position: '58% 16%', tall: '/images/photos/ai-chatbot-sali-on-phone-tall.jpg' },
  talk: { src: '/images/photos/first-call-by-the-window.jpg', position: '40% 60%' },
  find: { src: '/images/photos/find-the-right-ai-task.jpg', position: '26% 60%' },
  build: { src: '/images/photos/build-and-test-together.jpg', position: '40% 50%' },
  jobs: { src: '/images/photos/job-matching-on-phone.jpg', position: '66% 50%' },
  desk: { src: '/images/photos/man-at-desk-with-three-screens.jpg', position: '50% 24%' },
  papers: { src: '/images/photos/receipts-and-papers.jpg', position: '60% 50%' },
  craft: { src: '/images/photos/hands-at-work-on-a-lathe.jpg', position: '55% 60%' },
  vision: { src: '/images/photos/people-in-blue-light.jpg', position: '40% 40%' },
} as const;

export type PhotoName = keyof typeof PHOTOS;

/** One photo per service, in the order of SERVICE_PAGES: audit, automation, training, website, chatbot. */
export const SERVICE_PHOTOS: PhotoName[] = ['audit', 'automation', 'training', 'website', 'chatbot'];

/** One photo per step: talk, find the right task, build and hand over. */
export const STEP_PHOTOS: PhotoName[] = ['talk', 'find', 'build'];
