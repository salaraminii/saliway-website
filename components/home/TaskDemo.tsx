'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { Link } from '@/i18n/navigation';

export type DemoTexts = {
  groupLabel: string;
  other: string;
  otherLink: string;
  example: string;
  approve: string;
  approveNote: string;
  approved: string;
  approvedLink: string;
  ctaDefault: string;
  items: { name: string; cta: string; from: string; input: string; does: string; rows: { label: string; text: string }[] }[];
};

type Task = { index: number; picked: boolean; pick: (index: number) => void };
const TaskContext = createContext<Task>({ index: 0, picked: false, pick: () => {} });

/** Shares the chosen task between the hero demo and the last section of the page. */
export function TaskProvider({ children }: { children: ReactNode }) {
  const [task, setTask] = useState({ index: 0, picked: false });
  return (
    <TaskContext value={{ ...task, pick: (index) => setTask({ index, picked: true }) }}>
      {children}
    </TaskContext>
  );
}

/** Title of the last section: general first, then about the task the visitor chose. */
export function TaskCtaTitle({ fallback, titles }: { fallback: string; titles: string[] }) {
  const { index, picked } = useContext(TaskContext);
  return <>{picked ? titles[index] : fallback}</>;
}

/** Hero demo: choose a task, see what AI makes, approve it. Sample data only; nothing is sent. */
export default function TaskDemo({ t, className = '' }: { t: DemoTexts; className?: string }) {
  const { index, pick } = useContext(TaskContext);
  const [approved, setApproved] = useState(false);
  const statusRef = useRef<HTMLSpanElement>(null);
  const now = t.items[index];

  // The Approve button goes away after the click, so keyboard focus moves to the message that replaces it.
  useEffect(() => {
    if (approved) statusRef.current?.focus({ preventScroll: true });
  }, [approved]);

  return (
    <div className={`tint-sky grid gap-3 rounded-card p-3 lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-6 lg:p-6 ${className}`}>
      <div role="group" aria-label={t.groupLabel} className="flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap lg:gap-1">
        {t.items.map((item, i) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={i === index}
            onClick={() => {
              pick(i);
              setApproved(false);
            }}
            className={`min-h-11 cursor-pointer rounded-control px-3.5 text-left text-[17px] leading-[1.3] font-semibold tracking-[-0.02em] transition-colors lg:min-h-14 lg:px-5 lg:text-2xl ${
              i === index ? 'bg-primary text-white' : 'bg-white text-primary lg:bg-transparent lg:hover:bg-white'
            }`}
          >
            {item.name}
          </button>
        ))}
        <p className="basis-full px-1 pb-1 text-base lg:mt-auto lg:basis-auto lg:px-5 lg:pt-3 lg:pb-2">
          {t.other}{' '}
          <Link href="/contact" className="link whitespace-nowrap">
            {t.otherLink}
          </Link>
        </p>
      </div>

      <div aria-live="polite" className="flex flex-col rounded-control bg-white p-5 lg:min-h-[396px] lg:p-8">
        <p className="type-small flex justify-between gap-4 text-muted">
          <span>{now.from}</span>
          <span>{t.example}</span>
        </p>
        <p className="mt-1.5">{now.input}</p>
        <p className="mt-5 flex items-center gap-3 text-base font-semibold text-primary">
          <span aria-hidden className="h-3 w-3 shrink-0 rounded-full bg-accent" />
          {now.does}
          <span aria-hidden className="h-0.5 flex-1 bg-secondary-light" />
        </p>
        <dl className="mt-2">
          {now.rows.map((row) => (
            <div key={row.label} className="border-b border-line py-3 sm:grid sm:grid-cols-[132px_minmax(0,1fr)] sm:gap-5">
              <dt className="type-small text-muted sm:pt-1">{row.label}</dt>
              <dd className="text-lg leading-normal font-medium text-primary">{row.text}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex min-h-[68px] flex-wrap items-center gap-x-5 gap-y-3 pt-5 text-base">
          {approved ? (
            <>
              <span ref={statusRef} tabIndex={-1} className="inline-flex min-h-12 items-center gap-2.5 font-bold text-success outline-none">
                <Check size={22} strokeWidth={2} className="shrink-0" aria-hidden />
                {t.approved}
              </span>
              <Link href="/contact" className="link">
                {t.approvedLink}
              </Link>
            </>
          ) : (
            <>
              <button type="button" onClick={() => setApproved(true)} className="btn-secondary cursor-pointer">
                {t.approve}
              </button>
              <span>{t.approveNote}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
