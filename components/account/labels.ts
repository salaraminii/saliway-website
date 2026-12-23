import type sv from '@/messages/sv.json';
import type { JobsLabels } from '@/components/jobs/labels';

type Account = (typeof sv)['account'];

/** The texts of the sign-in pages, passed as props (no message catalogue is sent to the browser). */
export type AuthLabels = Pick<Account, 'signIn' | 'signUp' | 'consent' | 'code' | 'fresh' | 'errors'> & {
  privacyLink: string;
  newTab: string;
  unavailable: string;
};

/** The texts of the account: its own ones, and the ones it shares with Job matching. */
export type PanelLabels = Account['panel'] & { errors: Account['errors']; jobs: JobsLabels };

export function panelError(t: PanelLabels, code: unknown): string {
  if (typeof code === 'string') {
    if (code in t.errors) return t.errors[code as keyof PanelLabels['errors']];
    if (code in t.jobs.errors) return t.jobs.errors[code as keyof JobsLabels['errors']];
  }
  return t.jobs.errors.unavailable;
}

/** "12 mars" / "12 March" */
export const longDay = (locale: 'sv' | 'en', day: string) =>
  new Date(`${day.slice(0, 10)}T12:00:00Z`).toLocaleDateString(locale === 'sv' ? 'sv-SE' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
