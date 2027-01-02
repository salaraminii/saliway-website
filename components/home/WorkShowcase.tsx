import Image from 'next/image';
import { ExternalLink } from 'lucide-react';
import { CaseParts, WORK_CASES } from '@/components/CaseParts';
import ChatExcerpt, { ChatNote, type ChatTexts } from '@/components/ChatExcerpt';
import type { ExampleTexts } from '@/components/ExampleCase';
import type { WorkTexts } from '@/components/WorkGrid';
import { WORK_LINKS } from '@/lib/site';

/** Index in home.work.items and WORK_LINKS. The AI assistants come first: they are what the page sells. */
const ORDER: ({ item: number } & ({ chat: number } | { image: string }))[] = [
  { item: 3, chat: 0 },
  { item: 2, chat: 1 },
  { item: 0, image: '/images/work/salifoods.jpg' },
  { item: 1, image: '/images/work/hamed.jpg' },
];

/** Our real work on the home page: four equal pale panels, two real chat excerpts and two websites. Client cases: three parts. */
export default function WorkShowcase({
  t,
  examples,
  chats,
  chatsNote,
  newTab,
  className = '',
}: {
  t: WorkTexts;
  examples: ExampleTexts;
  chats: ChatTexts;
  chatsNote: string;
  newTab: string;
  className?: string;
}) {
  return (
    <ul className={`grid gap-x-8 gap-y-14 md:grid-cols-2 ${className}`}>
      {ORDER.map((work) => {
        const text = t.items[work.item];
        const url = WORK_LINKS[work.item];
        const example = examples.items[WORK_CASES[work.item]];
        return (
          <li key={text.title} className="lively">
            {'chat' in work ? (
              <>
                <ChatExcerpt chat={chats[work.chat]} className="shot relative min-h-[272px] md:h-80 lg:aspect-[16/10] lg:h-auto lg:min-h-0" />
                <ChatNote text={chatsNote} className="mt-2" />
              </>
            ) : (
              <div className="shot tint-sky relative aspect-[16/10] rounded-card px-4 pt-4 md:aspect-auto md:h-80 lg:aspect-[16/10] lg:h-auto lg:px-8 lg:pt-8">
                <Image
                  src={work.image}
                  alt=""
                  width={1280}
                  height={800}
                  sizes="(min-width: 1200px) 488px, (min-width: 768px) 45vw, 90vw"
                  className="h-full w-full rounded-t-control object-cover object-top"
                />
              </div>
            )}
            <h3 className="lively-title type-h3 mt-5 text-primary">{example?.title ?? text.title}</h3>
            {example ? <CaseParts t={examples} item={example} className="mt-3 max-w-[56ch]" /> : <p className="mt-1.5 max-w-[46ch]">{text.text}</p>}
            {url && (
              <a href={url} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-2">
                {'chat' in work ? t.open : t.visit}
                <span className="sr-only">
                  : {text.title} {newTab}
                </span>
                <ExternalLink size={16} strokeWidth={2} aria-hidden />
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
