'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { ChevronDown, LoaderCircle } from 'lucide-react';
import ErrorNote from '@/components/jobs/ErrorNote';
import { hasSearch, JOB_LIMITS, MAIL_EVERY } from '@/lib/jobs/types';
import { download } from './files';
import type { PanelLabels } from './labels';
import type { Act, Me } from './types';

function Row({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="flex flex-col items-start gap-4 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <div>
        <h2 className="type-h3 text-primary">{title}</h2>
        <p className="mt-1">{text}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </section>
  );
}

export default function SettingsTab({ t, me, busy, error, act }: { t: PanelLabels; me: Me; busy: string | null; error: string | null; act: Act }) {
  const s = t.settings;
  const [saved, setSaved] = useState(false);
  const [ask, setAsk] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaved((await act('settings', Object.fromEntries(new FormData(e.currentTarget)))) !== null);
  }

  return (
    <div className="max-w-[760px]">
      <form onSubmit={submit} onChange={() => setSaved(false)} noValidate className="space-y-6 pb-10">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-name" className="field-label">{s.name}</label>
            <input id="settings-name" name="name" type="text" autoComplete="given-name" maxLength={JOB_LIMITS.name} defaultValue={me.name} className="field-input" />
          </div>
          <div>
            <p className="field-label">{s.email}</p>
            <p className="flex min-h-12 items-center break-all text-primary">{me.email}</p>
          </div>
        </div>
        <fieldset>
          <legend className="field-label">{s.mail}</legend>
          <div className="space-y-1">
            {MAIL_EVERY.map((m) => (
              <label key={m} className="flex min-h-11 items-center gap-3">
                <input type="radio" name="mailEvery" value={m} defaultChecked={me.mailEvery === m} className="h-6 w-6 shrink-0 accent-secondary" />
                {s.mails[m]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="max-w-xs">
          <label htmlFor="settings-language" className="field-label">{s.language}</label>
          <div className="relative">
            <select id="settings-language" name="locale" defaultValue={me.locale} className="field-input">
              {(['sv', 'en'] as const).map((l) => <option key={l} value={l}>{s.languages[l]}</option>)}
            </select>
            <ChevronDown size={20} strokeWidth={2} aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink" />
          </div>
        </div>
        <ErrorNote text={error} />
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={busy !== null} className="btn-primary cursor-pointer">
            {busy === 'settings' && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
            {t.jobs.page.save}
          </button>
          <p role="status" className="font-medium text-success">{saved ? t.search.saved : ''}</p>
        </div>
      </form>

      {hasSearch(me.profile) && (
        <Row title={me.active ? s.searchTitle : t.next.paused.title} text={me.active ? s.searchText : t.next.paused.text}>
          <button type="button" disabled={busy !== null} onClick={() => void act(me.active ? 'pause' : 'resume')} className="btn-light cursor-pointer">
            {me.active ? t.jobs.page.pause : t.next.paused.button}
          </button>
        </Row>
      )}
      <Row title={s.dataTitle} text={s.dataText}>
        <button
          type="button"
          onClick={() => {
            const { today, canSearchNow, ...data } = me;
            void canSearchNow;
            download(`saliway-${today}.json`, 'application/json', JSON.stringify(data, null, 2));
          }}
          className="btn-light cursor-pointer"
        >
          {s.dataButton}
        </button>
      </Row>
      <Row title={s.devicesTitle} text={s.devicesText}>
        <button type="button" disabled={busy !== null} onClick={() => void act('sign-out-all')} className="btn-light cursor-pointer">{s.devicesTitle}</button>
      </Row>
      <Row title={s.deleteTitle} text={s.deleteText}>
        <button type="button" disabled={busy !== null} aria-expanded={ask} onClick={() => setAsk(!ask)} className="btn-light cursor-pointer text-error!">{s.deleteButton}</button>
      </Row>
      {ask && (
        <div role="alert" className="card border-error!">
          <p>{t.jobs.page.deleteAsk}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" disabled={busy !== null} onClick={() => void act('delete')} className="btn-secondary cursor-pointer border-error! text-error!">{t.jobs.page.deleteYes}</button>
            <button type="button" onClick={() => setAsk(false)} className="btn-light cursor-pointer">{t.jobs.page.cancel}</button>
          </div>
        </div>
      )}
    </div>
  );
}
