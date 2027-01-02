import Image from 'next/image';
import { ExternalLink } from 'lucide-react';
import { WORK_LINKS } from '@/lib/site';
import { CaseParts, WORK_CASES } from './CaseParts';
import type { ExampleTexts } from './ExampleCase';

export type WorkTexts = {
  title: string;
  lead: string;
  website: string;
  assistant: string;
  visit: string;
  open: string;
  items: { title: string; text: string }[];
};

/** width and height: the picture's own size in pixels. */
type Work = { kind: 'website' | 'assistant'; image: string; width: number; height: number };

/**
 * Real work (client message 2026-12-14), in the order of home.work.items. Links: WORK_LINKS in lib/site.ts.
 * The assistants are real Telegram chats, screenshots by Salar (2026-12-16), cut so that no profile picture,
 * price or phone number shows.
 */
const WORK: Work[] = [
  { kind: 'website', image: '/images/work/salifoods.jpg', width: 1280, height: 800 },
  { kind: 'website', image: '/images/work/hamed.jpg', width: 1280, height: 800 },
  { kind: 'assistant', image: '/images/work/sali-telegram.png', width: 442, height: 272 },
  { kind: 'assistant', image: '/images/work/cca-telegram.png', width: 432, height: 272 },
];

/** Cards for our real work: a picture, the kind (website or AI assistant), the name, one line and a link. */
export default function WorkGrid({
  t,
  examples,
  newTab,
  only,
  className = '',
}: {
  t: WorkTexts;
  examples: ExampleTexts;
  newTab: string;
  only?: Work['kind'];
  className?: string;
}) {
  const items = WORK.map((work, i) => ({ work, url: WORK_LINKS[i], text: t.items[i], example: examples.items[WORK_CASES[i]] })).filter(({ work }) => !only || work.kind === only);
  return (
    <ul className={`grid gap-6 sm:grid-cols-2 ${only ? '' : 'lg:grid-cols-4'} ${className}`}>
      {items.map(({ work, url, text, example }) => (
        <li key={text.title} className="lively card-soft flex flex-col overflow-hidden">
          <div className="shot relative aspect-[16/10] border-b border-line bg-bg">
            {/* Decorative (alt=""): the card's own title and text say what it shows. The chats fade in at the top,
                like a conversation that goes on above. */}
            <Image
              src={work.image}
              alt=""
              width={work.width}
              height={work.height}
              sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
              className={`h-full w-full object-cover ${work.kind === 'website' ? 'object-top' : 'object-center chat-fade'}`}
            />
          </div>
          <div className="flex flex-1 flex-col p-6">
            <p className="type-eyebrow text-secondary">{work.kind === 'website' ? t.website : t.assistant}</p>
            <h3 className="lively-title type-h3 mt-2 text-primary">{example?.title ?? text.title}</h3>
            {example ? <CaseParts t={examples} item={example} className="mt-3 flex-1" /> : <p className="mt-2 flex-1">{text.text}</p>}
            {url && (
              <a href={url} target="_blank" rel="noopener noreferrer" className="link mt-5 inline-flex min-h-11 items-center gap-2 self-start">
                {work.kind === 'website' ? t.visit : t.open}
                <span className="sr-only">
                  : {text.title} {newTab}
                </span>
                <ExternalLink size={16} strokeWidth={2} aria-hidden />
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
