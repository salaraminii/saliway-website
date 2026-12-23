import type { ReactNode } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import ChatExcerpt, { type ChatTexts } from '@/components/ChatExcerpt';
import { TELEGRAM_URL } from '@/lib/site';

export type ExampleItem = {
  title: string;
  lead: string;
  task: string;
  tools: string;
  before: string;
  after: string;
  approve: string;
  /** Only for Sali: how to try it. Contains <link>…</link> around the word Telegram. */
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

/** Index in demo.chats per example, in the order of home.examples.items: Sali, then the Culture Connect Academy assistant. */
const CHATS = [1, 0];

/** "text <link>Telegram</link> text" -> text with a link to Sali in Telegram. */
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

/**
 * Real examples, clearly labelled as such (client requests 2026-12-14): Sali and the Culture Connect Academy assistant.
 * Per example: the task, the tools, before and after, and where a person takes over. Only facts the client gave;
 * no invented numbers.
 */
export default function ExampleCase({ t, chats, className = '' }: { t: ExampleTexts; chats: ChatTexts; className?: string }) {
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
          {t.items.map((item, i) => (
            <li key={item.title} className="card-soft flex flex-col gap-6 p-3 pb-6 lg:pb-8">
              <ChatExcerpt chat={chats[CHATS[i]]} className="min-h-[260px]" />
              <div className="flex flex-1 flex-col gap-6 px-3 lg:px-5">
                <div>
                  <h3 className="type-h3 text-primary">{item.title}</h3>
                  <p className="mt-2">{item.lead}</p>
                </div>

                <Row label={t.taskLabel}>{item.task}</Row>
                <Row label={t.toolsLabel}>{item.tools}</Row>

                {/* Before and after: side by side on tablets, one under the other in the half-width desktop card */}
                <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center lg:grid-cols-1">
                  <div className="rounded-control bg-bg p-5">
                    <h4 className="font-semibold text-primary">{t.beforeLabel}</h4>
                    <p className="mt-2">{item.before}</p>
                  </div>
                  <ArrowRight size={24} strokeWidth={2} className="mx-auto rotate-90 text-secondary sm:rotate-0 lg:rotate-90" aria-hidden />
                  <div className="tint-sky rounded-control p-5">
                    <h4 className="font-semibold text-primary">{t.afterLabel}</h4>
                    <p className="mt-2">{item.after}</p>
                  </div>
                </div>

                <Row label={t.approveLabel}>{item.approve}</Row>

                {item.tryText && <p className="mt-auto border-t border-line pt-5">{withTelegramLink(item.tryText)}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
