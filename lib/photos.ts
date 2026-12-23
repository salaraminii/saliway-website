// The real photos on the site (client request 2026-12-23: real photos of the work, no drawings).
// The photographers are listed in docs/PHOTOS.md. The alt texts are in messages/*.json under "photos".
// Every photo has the same grade: its darkest tones are the brand navy (#0F1B33), so a photo runs into a navy section
// without a visible edge.
// No photo shows a person who can be recognised: that needs the person's consent (lag 1978:800 om namn och bild i reklam).
export const PHOTOS = {
  mind: { src: '/images/photos/mind.jpg', position: '0% 50%' },
  audit: { src: '/images/photos/audit.jpg', position: '55% 50%' },
  automation: { src: '/images/photos/automation.jpg', position: '55% 60%' },
  training: { src: '/images/photos/training.jpg', position: '62% 50%' },
  website: { src: '/images/photos/website.jpg', position: '50% 50%' },
  chatbot: { src: '/images/photos/chatbot.jpg', position: '46% 50%' },
  talk: { src: '/images/photos/talk.jpg', position: '40% 60%' },
  find: { src: '/images/photos/find.jpg', position: '26% 60%' },
  build: { src: '/images/photos/build.jpg', position: '40% 50%' },
  jobs: { src: '/images/photos/jobs.jpg', position: '66% 50%' },
  desk: { src: '/images/photos/desk.jpg', position: '30% 60%' },
  papers: { src: '/images/photos/papers.jpg', position: '60% 50%' },
  craft: { src: '/images/photos/craft.jpg', position: '55% 60%' },
  vision: { src: '/images/photos/vision.jpg', position: '40% 40%' },
} as const;

export type PhotoName = keyof typeof PHOTOS;

/** One photo per service, in the order of SERVICE_PAGES: audit, automation, training, website, chatbot. */
export const SERVICE_PHOTOS: PhotoName[] = ['audit', 'automation', 'training', 'website', 'chatbot'];

/** One photo per step: talk, find the right task, build and hand over. */
export const STEP_PHOTOS: PhotoName[] = ['talk', 'find', 'build'];
