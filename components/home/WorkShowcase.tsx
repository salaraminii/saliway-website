import Image from 'next/image';
import { ExternalLink } from 'lucide-react';
import type { WorkTexts } from '@/components/WorkGrid';
import { WORK_LINKS } from '@/lib/site';

export type ChatTexts = { question: string; answer: string }[];

/** Index in home.work.items and WORK_LINKS. The AI assistants come first: they are what the page sells. */
const ORDER: ({ item: number } & ({ chat: number } | { image: string }))[] = [
  { item: 3, chat: 0 },
  { item: 2, chat: 1 },
  { item: 0, image: '/images/work/salifoods.jpg' },
  { item: 1, image: '/images/work/hamed.jpg' },
];

/** Our real work on the home page: four equal pale panels, two real chat excerpts and two websites. */
export default function WorkShowcase({ t, chats, newTab, className = '' }: { t: WorkTexts; chats: ChatTexts; newTab: string; className?: string }) {
  return (
    <ul className={`grid gap-x-8 gap-y-14 md:grid-cols-2 ${className}`}>
      {ORDER.map((work) => {
        const text = t.items[work.item];
        const url = WORK_LINKS[work.item];
        return (
          <li key={text.title}>
            {'chat' in work ? (
              // Real answers from the assistants, in English on both language versions of the page.
              <div lang="en" className="tint-sky flex min-h-[272px] flex-col justify-center gap-3 rounded-card p-4 text-sm leading-normal md:h-80 lg:aspect-[16/10] lg:h-auto lg:min-h-0 lg:p-8 lg:text-base">
                <p className="max-w-[84%] self-end rounded-2xl rounded-br-sm bg-secondary px-4 py-2.5 text-white">{chats[work.chat].question}</p>
                <p className="max-w-[88%] self-start rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-primary">{chats[work.chat].answer}</p>
              </div>
            ) : (
              <div className="tint-sky aspect-[16/10] overflow-hidden rounded-card px-4 pt-4 md:aspect-auto md:h-80 lg:aspect-[16/10] lg:h-auto lg:px-8 lg:pt-8">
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
            <h3 className="type-h3 mt-5 text-primary">{text.title}</h3>
            <p className="mt-1.5 max-w-[46ch]">{text.text}</p>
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
