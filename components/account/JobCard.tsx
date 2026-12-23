'use client';

import { useState } from 'react';
import { CalendarPlus, ChevronDown, ExternalLink, Trash2 } from 'lucide-react';
import { APPLIED_STATUSES, JOB_LIMITS, JOB_STATUSES, type JobMatch, type JobStatus } from '@/lib/jobs/types';
import { deadlineCalendar, download } from './files';
import { longDay, type PanelLabels } from './labels';
import type { Track } from './types';

type Props = { t: PanelLabels; locale: 'sv' | 'en'; job: JobMatch; today: string; busy: boolean; track: Track; onRemove: () => void };

/** One job: the facts, why it fits, and where the person is with it. */
export default function JobCard({ t, locale, job, today, busy, track, onRemove }: Props) {
  const p = t.jobs.page;
  const [note, setNote] = useState(job.note);
  const [noteSaved, setNoteSaved] = useState(false);
  const facts = [job.place, p.workplace[job.workplace], p.swedish[job.swedish]].filter(Boolean);
  const passed = job.deadline !== null && job.deadline < today;
  const isNew = job.status === 'new';
  const applied = APPLIED_STATUSES.includes(job.status);
  const id = `job-${job.id}`;

  return (
    <li id={id} tabIndex={-1} className="card scroll-mt-40 outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <h3 lang="sv" className="type-h3 min-w-0 flex-1 basis-60 text-primary">{job.headline}</h3>
        <span className="tint-sky type-small rounded-control px-3 py-1 font-medium text-primary">
          {job.score ? p.score.replace('{score}', String(job.score)) : t.jobsTab.own}
        </span>
      </div>
      {job.employer && <p className="mt-1 font-medium break-words">{job.employer}</p>}
      <p className="type-small mt-1 text-muted">{(job.own ? facts : [...facts, t.jobsTab.found.replace('{day}', longDay(locale, job.day))]).join(' · ')}</p>
      {/* After the application the reasons are no longer needed, so the card gets shorter. */}
      {job.reason && !applied && (
        <div className="mt-4">
          <h4 className="type-small font-medium text-primary">{p.why}</h4>
          <p>{job.reason}</p>
        </div>
      )}
      {job.gap && !applied && (
        <div className="mt-3">
          <h4 className="type-small font-medium text-primary">{p.gap}</h4>
          <p>{job.gap}</p>
        </div>
      )}
      {job.deadline && !applied && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5">
          <p className={`font-medium ${passed ? 'text-muted' : 'text-primary'}`}>{(passed ? t.jobsTab.passed : p.deadline).replace('{day}', longDay(locale, job.deadline))}</p>
          {!passed && job.status !== 'not_relevant' && (
            <button
              type="button"
              onClick={() => download('saliway.ics', 'text/calendar;charset=utf-8', deadlineCalendar(job, `${p.deadline.replace('{day}', longDay(locale, job.deadline!))}: ${job.headline}`))}
              className="link inline-flex min-h-11 cursor-pointer items-center gap-2"
            >
              <CalendarPlus size={18} strokeWidth={2} aria-hidden />
              {t.jobsTab.calendar}
            </button>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        {job.url && (
          <a href={job.url} target="_blank" rel="noopener noreferrer" className={isNew || job.status === 'saved' ? 'btn-primary' : 'btn-light'}>
            {p.open}
            <span className="sr-only"> {t.jobs.form.newTab}</span>
            <ExternalLink size={18} strokeWidth={2} aria-hidden />
          </a>
        )}
        {isNew && <button type="button" disabled={busy} onClick={() => void track(job, { status: 'saved' })} className="btn-light">{t.jobsTab.save}</button>}
        {(isNew || job.status === 'saved') && (
          <button type="button" disabled={busy} onClick={() => void track(job, { status: 'applied' })} className="btn-light">{p.applied}</button>
        )}
        {isNew && <button type="button" disabled={busy} onClick={() => void track(job, { status: 'not_relevant' })} className="btn-light">{p.notRelevant}</button>}
      </div>

      {!isNew && (
        <div className="mt-6 border-t border-line pt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-status`} className="field-label">{t.jobsTab.status}</label>
              <div className="relative">
                <select id={`${id}-status`} disabled={busy} className="field-input" value={job.status} onChange={(e) => void track(job, { status: e.target.value as JobStatus })}>
                  {JOB_STATUSES.map((s) => <option key={s} value={s}>{t.steps[s]}</option>)}
                </select>
                <ChevronDown size={20} strokeWidth={2} aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink" />
              </div>
            </div>
            {applied && (
              <div>
                <label htmlFor={`${id}-day`} className="field-label">{t.jobsTab.appliedOn}</label>
                <input
                  id={`${id}-day`}
                  type="date"
                  max={today}
                  className="field-input"
                  defaultValue={job.applied_on ?? today}
                  onBlur={(e) => {
                    if (e.target.value && e.target.value !== job.applied_on && e.target.validity.valid) void track(job, { applied_on: e.target.value });
                  }}
                />
              </div>
            )}
          </div>
          {job.status !== 'not_relevant' && (
            <details className="mt-3" open={job.note !== '' || undefined}>
              <summary className="link min-h-11 cursor-pointer content-center">{t.jobsTab.note}</summary>
              <label htmlFor={`${id}-note`} className="type-small mb-2 block text-muted">{t.jobsTab.noteHint}</label>
              <textarea
                id={`${id}-note`}
                rows={3}
                maxLength={JOB_LIMITS.note}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setNoteSaved(false);
                }}
                className="field-input min-h-24!"
              />
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  disabled={busy || note === job.note}
                  onClick={async () => setNoteSaved(await track(job, { note }))}
                  className="btn-light disabled:cursor-default disabled:text-muted"
                >
                  {t.jobsTab.noteSave}
                </button>
                <p role="status" className="font-medium text-success">{noteSaved ? t.jobsTab.noteSaved : ''}</p>
              </div>
            </details>
          )}
          {job.own && (
            <button type="button" disabled={busy} onClick={onRemove} className="link mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2">
              <Trash2 size={18} strokeWidth={2} aria-hidden />
              {t.jobsTab.remove}
            </button>
          )}
        </div>
      )}
    </li>
  );
}
