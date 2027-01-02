import { Fragment, type ReactNode } from 'react';
import Image from 'next/image';
import { ArrowRight, MessageCircle } from 'lucide-react';
import ChatExcerpt, { ChatNote, type ChatTexts } from '@/components/ChatExcerpt';
import { CaseQuote } from '@/components/CaseParts';
import { TELEGRAM_URL } from '@/lib/site';

export type ExampleItem = {
  title: string;
  before: string;
  after: string;
  /** Client cases: what we did, between before and after. */
  builtLabel?: string;
  built?: string;
  /** Client cases: the client's own words, after written approval. Empty = not shown. */
  quote?: string;
  lead?: string;
  task?: string;
  tools?: string;
  approve?: string;
  /** Only for Sewa: how to try it. Contains <link>…</link> around the word Telegram. */
  tryText?: string;
};

export type ExampleTexts = {
  label: string;
  title: string;
  lead: string;
  taskLabel: string;
  toolsLabel: string;
  beforeLabel: string;
  afterLabel: string;
  approveLabel: string;
  items: ExampleItem[];
};

/** What shows above each example, in the order of home.examples.items: Sewa, Culture Connect Academy, HAMED. */
const MEDIA: ({ chat: number } | { image: string })[] = [{ chat: 1 }, { chat: 0 }, { image: '/images/work/hamed.jpg' }];

/** "text <link>Telegram</link> text" -> text with a link to Sewa in Telegram. */
function withTelegramLink(text: string): ReactNode {
  const match = text.match(/^(.*)<link>(.*)<\/link>(.*)$/);
  if (!match) return text;
  return (
    <>
      {match[1]}
      <a href={TELEGRAM_URL} className="link">
        {match[2]}
      </a>
      {match[3]}
    </>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t border-line pt-5 sm:grid sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-5">
      <h4 className="font-semibold text-primary">{label}</h4>
      <p className="mt-1 sm:mt-0">{children}</p>
    </div>
  );
}

function Panel({ label, tint, children }: { label?: string; tint: string; children: ReactNode }) {
  return (
    <div className={`rounded-control p-5 ${tint}`}>
      <h4 className="font-semibold text-primary">{label}</h4>
      <p className="mt-2">{children}</p>
    </div>
  );
}

/**
 * Real examples, clearly labelled as such (client requests 2026-12-14 and 2027-01-02): Sewa, and two client cases in
 * three short parts (before, what we did, after). Only facts the client gave;
 * no invented numbers.
 */
export default function ExampleCase({
  t,
  chats,
  chatsNote,
  className = '',
}: {
  t: ExampleTexts;
  chats: ChatTexts;
  chatsNote: string;
  className?: string;
}) {
  return (
    <section id="examples" aria-labelledby="examples-title" className={className}>
      <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-primary">
            <MessageCircle size={16} strokeWidth={2} className="text-secondary" aria-hidden />
            {t.label}
          </p>
          <h2 id="examples-title" className="type-h2 mt-4 text-primary">
            {t.title}
          </h2>
          <p className="type-body-lg mt-4 max-w-[60ch]">{t.lead}</p>
        </div>

        <ul className="mt-10 grid gap-6 lg:grid-cols-2">
          {t.items.map((item, i) => {
            const media = MEDIA[i];
            // A last card without a neighbour takes the whole row: the picture on the left, the text on the right.
            const wide = i === t.items.length - 1 && i % 2 === 0;
            const steps = [
              { label: t.beforeLabel, text: item.before, tint: 'bg-bg' },
              ...(item.built ? [{ label: item.builtLabel, text: item.built, tint: 'bg-bg' }] : []),
              { label: t.afterLabel, text: item.after, tint: 'tint-sky' },
            ];
            return (
              <li key={item.title} className={`card-soft flex flex-col gap-6 p-3 pb-6 lg:pb-8 ${wide ? 'lg:col-span-2 lg:flex-row lg:items-start lg:*:basis-1/2' : ''}`}>
                {'chat' in media ? (
                  <div>
                    <ChatExcerpt chat={chats[media.chat]} className="min-h-[260px]" />
                    <ChatNote text={chatsNote} className="mt-2 px-3 lg:px-5" />
                  </div>
                ) : (
                  <div className="tint-sky rounded-card px-4 pt-4 lg:px-8 lg:pt-8">
                    <Image src={media.image} alt="" width={1280} height={800} sizes="(min-width: 1024px) 520px, 90vw" className="aspect-[16/10] w-full rounded-t-control object-cover object-top" />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-6 px-3 lg:px-5">
                  <div>
                    <h3 className="type-h3 text-primary">{item.title}</h3>
                    {item.lead && <p className="mt-2">{item.lead}</p>}
                  </div>

                  {item.task && <Row label={t.taskLabel}>{item.task}</Row>}
                  {item.tools && <Row label={t.toolsLabel}>{item.tools}</Row>}

                  {/* Before and after: side by side on tablets, one under the other in the half-width desktop card.
                      Client cases have three parts, always one under the other. */}
                  <div className={`grid gap-3 ${item.built ? '' : 'sm:grid-cols-[1fr_auto_1fr] sm:items-center lg:grid-cols-1'}`}>
                    {steps.map((step, n) => (
                      <Fragment key={step.label}>
                        {n > 0 && (
                          <ArrowRight size={24} strokeWidth={2} className={`mx-auto rotate-90 text-secondary ${item.built ? '' : 'sm:rotate-0 lg:rotate-90'}`} aria-hidden />
                        )}
                        <Panel label={step.label} tint={step.tint}>
                          {step.text}
                        </Panel>
                      </Fragment>
                    ))}
                  </div>

                  {item.approve && <Row label={t.approveLabel}>{item.approve}</Row>}
                  <CaseQuote quote={item.quote} />

                  {item.tryText && <p className="mt-auto border-t border-line pt-5">{withTelegramLink(item.tryText)}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
