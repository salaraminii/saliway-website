import type { ReactNode } from 'react';
import { ArrowRight, Clock, MessageCircle, UserCheck, Wrench, ListChecks } from 'lucide-react';
import { TELEGRAM_URL } from '@/lib/site';

export type ExampleTexts = {
  label: string;
  title: string;
  lead: string;
  taskLabel: string;
  task: string;
  toolsLabel: string;
  tools: string;
  beforeLabel: string;
  before: string;
  afterLabel: string;
  after: string;
  approveLabel: string;
  approve: string;
  tryText: string;
};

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

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="tint-sky flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-secondary" aria-hidden>
        {icon}
      </span>
      <div>
        <h3 className="font-semibold text-primary">{label}</h3>
        <p className="mt-1">{children}</p>
      </div>
    </div>
  );
}

/**
 * A real example, clearly labelled as one (client request 2026-12-14): the task, the tools, before and after,
 * and where a person approves. Only facts the client gave; no invented numbers.
 */
export default function ExampleCase({ t, className = '' }: { t: ExampleTexts; className?: string }) {
  return (
    <section aria-labelledby="example-title" className={className}>
      <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-primary">
            <MessageCircle size={16} strokeWidth={2} className="text-secondary" aria-hidden />
            {t.label}
          </p>
          <h2 id="example-title" className="type-h2 mt-4 text-primary">
            {t.title}
          </h2>
          <p className="type-body-lg mt-4 max-w-[60ch]">{t.lead}</p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="card-soft space-y-6 p-6 lg:p-8">
            <Row icon={<ListChecks size={20} strokeWidth={2} />} label={t.taskLabel}>
              {t.task}
            </Row>
            <Row icon={<Wrench size={20} strokeWidth={2} />} label={t.toolsLabel}>
              {t.tools}
            </Row>
            <Row icon={<UserCheck size={20} strokeWidth={2} />} label={t.approveLabel}>
              {t.approve}
            </Row>
          </div>

          {/* Before and after: side by side on tablets, one under the other in the half-width desktop card */}
          <div className="card-soft grid content-center gap-4 p-6 sm:grid-cols-[1fr_auto_1fr] sm:items-center lg:grid-cols-1 lg:p-8">
            <div className="rounded-control bg-bg p-5">
              <h3 className="flex items-center gap-2 font-semibold text-primary">
                <Clock size={18} strokeWidth={2} className="text-muted" aria-hidden />
                {t.beforeLabel}
              </h3>
              <p className="mt-2">{t.before}</p>
            </div>
            <ArrowRight size={24} strokeWidth={2} className="mx-auto rotate-90 text-secondary sm:rotate-0 lg:rotate-90" aria-hidden />
            <div className="tint-sky rounded-control p-5">
              <h3 className="flex items-center gap-2 font-semibold text-primary">
                <MessageCircle size={18} strokeWidth={2} className="text-secondary" aria-hidden />
                {t.afterLabel}
              </h3>
              <p className="mt-2">{t.after}</p>
            </div>
          </div>
        </div>

        <p className="mt-8 max-w-[60ch]">{withTelegramLink(t.tryText)}</p>
      </div>
    </section>
  );
}
