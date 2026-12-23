'use client';

import { useState } from 'react';
import { FileText } from 'lucide-react';
import { SkillFields, type Settings } from '@/components/jobs/ProfileFields';
import CvForm from './CvForm';
import { longDay, type PanelLabels } from './labels';
import type { Me } from './types';

/** The CV, and what the AI read in it. Without a CV: a field for one, and facts that the person can fill in. */
export default function ProfileTab({ t, locale, me, value, version, onChange, reload }: {
  /** Starts the fields again after a save or a new CV. */
  version: number;
  t: PanelLabels; locale: 'sv' | 'en'; me: Me; value: Settings; onChange: (v: Settings) => void; reload: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const hasCv = me.cvUpdatedAt !== null;
  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14">
      <section aria-labelledby="profile-title" className="order-last lg:order-none">
        <h2 id="profile-title" className="type-h2 text-primary">{t.profile.title}</h2>
        <p className="mt-2 mb-6">{hasCv ? t.profile.text : t.profile.textNoCv}</p>
        <SkillFields key={version} labels={t.jobs} value={value} onChange={onChange} />
      </section>
      <section aria-labelledby="cv-title" className="tint-sky rounded-card p-6">
        <h2 id="cv-title" className="type-h3 flex items-center gap-3 text-primary">
          <FileText size={24} strokeWidth={2} className="shrink-0 text-secondary" aria-hidden />
          {t.cv.title}
        </h2>
        <p className="mt-3">{me.cvUpdatedAt ? t.cv.read.replace('{day}', longDay(locale, me.cvUpdatedAt)) : t.cv.none}</p>
        <p role="status" className="mt-3 font-medium text-success empty:hidden">{done ? t.cv.done : ''}</p>
        {open ? (
          <div className="mt-5 rounded-card bg-white p-5">
            <p className="mb-5">{hasCv ? t.cv.replaceText : t.cv.addText}</p>
            <CvForm
              t={t}
              first={false}
              onDone={async () => {
                await reload();
                setOpen(false);
                setDone(true);
              }}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              setDone(false);
            }}
            className="btn-primary mt-5 cursor-pointer"
          >
            {hasCv ? t.cv.replace : t.cv.add}
          </button>
        )}
      </section>
    </div>
  );
}
