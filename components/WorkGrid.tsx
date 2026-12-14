import Image from 'next/image';
import { Bot, ExternalLink, GraduationCap, type LucideIcon } from 'lucide-react';
import { WORK_LINKS } from '@/lib/site';

export type WorkTexts = {
  title: string;
  lead: string;
  website: string;
  assistant: string;
  visit: string;
  open: string;
  items: { title: string; text: string }[];
};

type Work = { kind: 'website'; image: string } | { kind: 'assistant'; icon: LucideIcon };

/** Real work (client message 2026-12-14), in the order of home.work.items. Links: WORK_LINKS in lib/site.ts. */
const WORK: Work[] = [
  { kind: 'website', image: '/images/work/salifoods.jpg' },
  { kind: 'website', image: '/images/work/hamed.jpg' },
  { kind: 'assistant', icon: Bot },
  { kind: 'assistant', icon: GraduationCap },
];

/** A small chat drawn with shapes only, for the AI assistant cards. Decorative. */
function ChatArt({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div className="tint-sky flex h-full w-full items-center justify-center px-6 py-4" aria-hidden="true">
      <div className="w-full max-w-[210px] rounded-2xl bg-white p-3 shadow-lg ring-1 shadow-primary/10 ring-line">
        <div className="flex items-center gap-2 border-b border-line pb-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-white">
            <Icon size={15} strokeWidth={2} />
          </span>
          <span className="h-2 w-14 rounded-full bg-line" />
        </div>
        <div className="mt-2 space-y-1.5">
          <span className="block h-3.5 w-3/4 rounded-lg rounded-bl-sm bg-bg ring-1 ring-line" />
          <span className="ml-auto block h-3.5 w-2/3 rounded-lg rounded-br-sm bg-secondary" />
          <span className="block h-3.5 w-1/2 rounded-lg rounded-bl-sm bg-bg ring-1 ring-line" />
        </div>
      </div>
    </div>
  );
}

/** Cards for our real work: a picture, the kind (website or AI assistant), the name, one line and a link. */
export default function WorkGrid({
  t,
  newTab,
  only,
  className = '',
}: {
  t: WorkTexts;
  newTab: string;
  only?: Work['kind'];
  className?: string;
}) {
  const items = WORK.map((work, i) => ({ work, url: WORK_LINKS[i], text: t.items[i] })).filter(({ work }) => !only || work.kind === only);
  return (
    <ul className={`grid gap-6 sm:grid-cols-2 ${only ? '' : 'lg:grid-cols-4'} ${className}`}>
      {items.map(({ work, url, text }) => (
        <li key={text.title} className="card-soft flex flex-col overflow-hidden">
          <div className="aspect-[16/10] overflow-hidden border-b border-line bg-bg">
            {work.kind === 'website' ? (
              <Image
                src={work.image}
                alt=""
                width={1280}
                height={800}
                sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <ChatArt icon={work.icon} />
            )}
          </div>
          <div className="flex flex-1 flex-col p-6">
            <p className="type-eyebrow text-secondary">{work.kind === 'website' ? t.website : t.assistant}</p>
            <h3 className="type-h3 mt-2 text-primary">{text.title}</h3>
            <p className="mt-2 flex-1">{text.text}</p>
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
