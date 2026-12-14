'use client';

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { MessageCircle, SendHorizontal, X } from 'lucide-react';
import { Link, usePathname, useRouter } from '@/i18n/navigation';

export type ChatLabels = {
  open: string;
  close: string;
  name: string;
  role: string;
  welcome: string;
  privacyHint: string;
  quick: string[];
  inputLabel: string;
  send: string;
  typing: string;
  summaryTitle: string;
  summaryNote: string;
  unavailable: string;
  limit: string;
};

type Msg =
  | { role: 'user'; text: string }
  | { role: 'assistant'; text: string; booking?: boolean; summary?: string }
  | { role: 'notice'; kind: 'limit' | 'unavailable' };

type Saved = { messages: Msg[]; bookingShown: boolean };

// GLOSSARY.md "Conversation": lives in this browser tab only (sessionStorage), never on the server.
const STORE_KEY = 'sali-conversation';
// Handed to the contact form (components/ContactForm.tsx) when the visitor clicks "Book a call".
export const SUMMARY_KEY = 'sali-summary';
const MAX_INPUT = 1000;

function load(): Saved {
  try {
    const raw = sessionStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw) as Saved;
  } catch {}
  return { messages: [], bookingShown: false };
}

function save(s: Saved) {
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {}
}

/** "text <link>words</link> text" -> text with a link to the privacy page (opens in a new tab). */
function withPrivacyLink(text: string): ReactNode {
  const match = text.match(/^(.*)<link>(.*)<\/link>(.*)$/);
  if (!match) return text;
  return (
    <>
      {match[1]}
      <Link href="/privacy" target="_blank" rel="noopener" className="link">
        {match[2]}
      </Link>
      {match[3]}
    </>
  );
}

export default function ChatWidget({ labels, locale, bookLabel }: { labels: ChatLabels; locale: string; bookLabel: string }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<Saved>({ messages: [], bookingShown: false });
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const fabRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const router = useRouter();
  const pathname = usePathname();

  // The saved conversation lives in sessionStorage, which exists only in the browser: read it once after hydration.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from an external store (sessionStorage) on mount
  useEffect(() => setState(load()), []);

  // Close the panel when the visitor moves to another page (state adjusted during render, as React recommends).
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    // Mobile: the panel covers the screen, so the page behind must not scroll.
    const mobile = window.matchMedia('(max-width: 1023px)').matches;
    if (mobile) document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [state, open]);

  // The button is hidden while the panel is open, so focus it only after it is shown again.
  const restoreFocus = useRef(false);
  const close = useCallback(() => {
    restoreFocus.current = true;
    setOpen(false);
  }, []);
  useEffect(() => {
    if (!open && restoreFocus.current) {
      restoreFocus.current = false;
      fabRef.current?.focus();
    }
  }, [open]);

  const update = (fn: (s: Saved) => Saved) =>
    setState((prev) => {
      const next = fn(prev);
      save(next);
      return next;
    });

  const ended = state.messages.some((m) => m.role === 'notice');

  async function send(text: string) {
    const clean = text.trim().slice(0, MAX_INPUT);
    if (!clean || busy || ended) return;
    setInput('');
    setBusy(true);

    const withUser: Saved = { ...state, messages: [...state.messages, { role: 'user', text: clean }] };
    update(() => withUser);

    // Only text goes to the server: no notices, no summaries.
    const history = withUser.messages
      .filter((m): m is Exclude<Msg, { role: 'notice' }> => m.role !== 'notice')
      .filter((m) => m.text.trim() !== '')
      .map((m) => ({ role: m.role, content: m.text }));

    let answer = '';
    let booking = false;
    let summary: string | undefined;
    let notice: 'limit' | 'unavailable' | undefined;
    const render = () =>
      update((s) => {
        const base = withUser.messages;
        const msgs: Msg[] = [...base];
        if (answer || booking) msgs.push({ role: 'assistant', text: answer, booking, summary });
        if (notice) msgs.push({ role: 'notice', kind: notice });
        return { messages: msgs, bookingShown: s.bookingShown || booking };
      });

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale, messages: history, bookingShown: state.bookingShown }),
      });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const l of lines) {
          if (!l.trim()) continue;
          const ev = JSON.parse(l) as { t: string; v?: string; summary?: string; reason?: 'limit' | 'unavailable' };
          if (ev.t === 'text' && ev.v) answer += ev.v;
          else if (ev.t === 'booking') {
            booking = true;
            summary = ev.summary?.trim() || undefined;
          }
          else if (ev.t === 'stop') notice = ev.reason === 'limit' ? 'limit' : 'unavailable';
        }
        render();
      }
      if (!answer && !booking && !notice) notice = 'unavailable';
    } catch {
      notice = 'unavailable';
    }
    render();
    setBusy(false);
    inputRef.current?.focus();
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(input);
    }
  }

  function book(summary?: string) {
    try {
      if (summary) sessionStorage.setItem(SUMMARY_KEY, summary);
    } catch {}
    setOpen(false);
    router.push('/contact');
  }

  const hasUser = state.messages.some((m) => m.role === 'user');
  const last = state.messages[state.messages.length - 1];
  const waiting = busy && last?.role === 'user';

  return (
    <>
      <button
        ref={fabRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls={open ? `${titleId}-panel` : undefined}
        className={`chat-fab fixed right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-white shadow-lg transition-colors hover:bg-secondary-hover focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary lg:right-6 ${
          open ? 'hidden' : ''
        }`}
      >
        <MessageCircle size={26} strokeWidth={2} aria-hidden />
        <span className="sr-only">{labels.open}</span>
      </button>

      {open && (
        <div
          id={`${titleId}-panel`}
          role="dialog"
          aria-labelledby={titleId}
          onKeyDown={(e) => e.key === 'Escape' && close()}
          className="fixed inset-0 z-40 flex flex-col bg-white lg:inset-auto lg:right-6 lg:bottom-6 lg:h-[min(640px,calc(100dvh-48px))] lg:w-[400px] lg:rounded-card lg:border lg:border-line lg:shadow-xl"
        >
          <div className="flex items-center gap-3 border-b border-line px-5 py-3 pt-[calc(12px+env(safe-area-inset-top))] lg:pt-3">
            <span aria-hidden className="h-3 w-3 shrink-0 rounded-full bg-accent" />
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="font-bold text-primary">
                {labels.name}
              </h2>
              <p className="text-sm text-muted">{labels.role}</p>
            </div>
            <button
              type="button"
              onClick={close}
              className="flex h-11 w-11 items-center justify-center rounded-control text-primary hover:bg-bg"
            >
              <X size={22} strokeWidth={2} aria-hidden />
              <span className="sr-only">{labels.close}</span>
            </button>
          </div>

          <div
            ref={listRef}
            role="log"
            aria-live="polite"
            aria-busy={busy}
            className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5"
          >
            <Bubble from="assistant">
              <p>{labels.welcome}</p>
              <p className="mt-2 text-sm text-muted">{withPrivacyLink(labels.privacyHint)}</p>
            </Bubble>

            {!hasUser && (
              <div className="flex flex-wrap gap-2">
                {labels.quick.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void send(q)}
                    className="min-h-11 rounded-full border border-secondary px-4 py-2 text-left text-sm font-medium text-secondary hover:border-secondary-hover hover:text-secondary-hover"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {state.messages.map((m, i) => {
              if (m.role === 'user') return <Bubble key={i} from="user">{m.text}</Bubble>;
              if (m.role === 'notice') {
                return (
                  <Bubble key={i} from="assistant">
                    <p>{m.kind === 'limit' ? labels.limit : labels.unavailable}</p>
                    <button type="button" onClick={() => book()} className="btn-secondary mt-3 w-full">
                      {bookLabel}
                    </button>
                  </Bubble>
                );
              }
              return (
                <div key={i} className="space-y-3">
                  {m.text && <Bubble from="assistant">{m.text}</Bubble>}
                  {m.summary ? (
                    <div className="rounded-card border border-line bg-bg p-4">
                      <p className="text-sm font-bold text-primary">{labels.summaryTitle}</p>
                      <p className="mt-1 text-sm whitespace-pre-line">{m.summary}</p>
                      <p className="mt-2 text-sm text-muted">{labels.summaryNote}</p>
                      <button type="button" onClick={() => book(m.summary)} className="btn-secondary mt-3 w-full">
                        {bookLabel}
                      </button>
                    </div>
                  ) : (
                    m.booking && (
                      <div className="mr-10">
                        <button type="button" onClick={() => book()} className="btn-secondary w-full">
                          {bookLabel}
                        </button>
                      </div>
                    )
                  )}
                </div>
              );
            })}

            {waiting && (
              <p className="text-sm text-muted" role="status">
                {labels.typing}
              </p>
            )}
          </div>

          <form onSubmit={onSubmit} className="flex items-end gap-2 border-t border-line px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
            <label htmlFor={`${titleId}-input`} className="sr-only">
              {labels.inputLabel}
            </label>
            <textarea
              ref={inputRef}
              id={`${titleId}-input`}
              rows={1}
              maxLength={MAX_INPUT}
              value={input}
              disabled={ended}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={labels.inputLabel}
              className="field-input max-h-32 min-h-12 flex-1 resize-none"
            />
            <button
              type="submit"
              disabled={busy || ended || !input.trim()}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-secondary text-white hover:bg-secondary-hover disabled:opacity-50"
            >
              <SendHorizontal size={22} strokeWidth={2} aria-hidden />
              <span className="sr-only">{labels.send}</span>
            </button>
          </form>
        </div>
      )}
    </>
  );
}

function Bubble({ from, children }: { from: 'user' | 'assistant'; children: ReactNode }) {
  return from === 'user' ? (
    <div className="ml-10 rounded-card rounded-br-sm bg-secondary px-4 py-3 whitespace-pre-line text-white">{children}</div>
  ) : (
    <div className="mr-10 rounded-card rounded-bl-sm bg-bg px-4 py-3 whitespace-pre-line">{children}</div>
  );
}
