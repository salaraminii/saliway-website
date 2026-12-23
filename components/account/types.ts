import type { Settings } from '@/components/jobs/ProfileFields';
import type { JobMatch, JobStatus, MailEvery } from '@/lib/jobs/types';

/** The answer of /api/jobs/me. */
export type Me = Settings & {
  email: string;
  name: string;
  locale: 'sv' | 'en';
  mailEvery: MailEvery;
  cvUpdatedAt: string | null;
  started: boolean;
  active: boolean;
  lastRunDay: string | null;
  canSearchNow: boolean;
  /** Today in Sweden. */
  today: string;
  matches: JobMatch[];
};

export const TABS = ['overview', 'jobs', 'search', 'profile', 'settings'] as const;
export type Tab = (typeof TABS)[number];
export type JobFilter = JobStatus | 'all';

/** Sends one action. The new account state is already on the screen when it is done. */
export type Act = (action: string, extra?: object) => Promise<Record<string, unknown> | null>;
export type Track = (job: JobMatch, change: Partial<Pick<JobMatch, 'status' | 'note' | 'applied_on'>>) => Promise<boolean>;

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
