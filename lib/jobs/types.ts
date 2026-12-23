// Shapes and limits for Job matching, shared by the browser and the server. No secrets here.
export const WORKTIMES = ['any', 'full', 'part'] as const;
export type Worktime = (typeof WORKTIMES)[number];

/** What the AI read from the CV. The person can change it in the account. The CV itself is not stored. */
export type JobProfile = {
  /** Job titles that the AI chose from the CV. */
  titles: string[];
  /** Job titles that the person added, for example to change career (client request 2026-12-23). */
  ownTitles: string[];
  /** When the person last changed the search. The next run then looks back 14 days again. Empty = never. */
  changedAt: string;
  goal: string;
  summary: string;
  skills: string[];
  education: string[];
  certificates: string[];
  languages: string[];
  experienceYears: number;
};

/** At least one job title: then there is something to search for, with or without a CV. Same rule as the column has_search. */
export const hasSearch = (p: Pick<JobProfile, 'titles' | 'ownTitles'>) => p.titles.length + p.ownTitles.length > 0;

export type JobFilters = {
  /** County codes, see REGIONS. Empty = all of Sweden. */
  regions: string[];
  /** Towns or municipalities inside the counties. Empty = the whole county. */
  towns: string[];
  /** Also show remote jobs from all of Sweden. */
  remote: boolean;
  worktime: Worktime;
  /** The person has a driving licence. Without one, ads that require it are removed. */
  licence: boolean;
  /** Only ads that do not require experience. */
  noExperience: boolean;
};

export const NO_FILTERS: JobFilters = { regions: [], towns: [], remote: false, worktime: 'any', licence: false, noExperience: false };

/** What a person without a CV chooses in the sign-up. */
export type OwnSearch = { titles: string[]; filters: JobFilters };

/** The steps of a job in the account, in order. */
export const JOB_STATUSES = ['new', 'saved', 'applied', 'interview', 'offer', 'rejected', 'not_relevant'] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];
/** From here on the person has applied, so the job has a day in applied_on. */
export const APPLIED_STATUSES: readonly JobStatus[] = ['applied', 'interview', 'offer', 'rejected'];

/** How often the person wants emails with new jobs. */
export const MAIL_EVERY = ['day', 'week', 'never'] as const;
export type MailEvery = (typeof MAIL_EVERY)[number];

export type SwedishLevel = 'fluent' | 'basic' | 'english_ok' | 'unclear';
export type Workplace = 'onsite' | 'hybrid' | 'remote' | 'unclear';

export type JobMatch = {
  id: string;
  day: string;
  /** Null for a job that the person added. */
  score: number | null;
  headline: string;
  employer: string;
  place: string;
  reason: string;
  gap: string;
  swedish: SwedishLevel;
  workplace: Workplace;
  deadline: string | null;
  url: string;
  status: JobStatus;
  note: string;
  applied_on: string | null;
  /** The person found this job in another place and added it. */
  own: boolean;
};

export const JOB_LIMITS = {
  name: 80,
  note: 1000,
  ownJobs: 200,
  email: 254,
  titles: 6,
  ownTitles: 4,
  title: 60,
  goal: 300,
  wish: 200,
  summary: 600,
  list: 30,
  item: 120,
  towns: 8,
  cvText: 20_000,
  /** Vercel accepts request bodies up to 4.5 MB. */
  cvBytes: 4_000_000,
} as const;

/** Swedish counties. The codes are the official county codes that the Platsbanken API uses. */
export const REGIONS: readonly (readonly [code: string, name: string])[] = [
  ['10', 'Blekinge'], ['20', 'Dalarna'], ['09', 'Gotland'], ['21', 'Gävleborg'], ['13', 'Halland'],
  ['23', 'Jämtland'], ['06', 'Jönköping'], ['08', 'Kalmar'], ['07', 'Kronoberg'], ['25', 'Norrbotten'],
  ['12', 'Skåne'], ['01', 'Stockholm'], ['04', 'Södermanland'], ['03', 'Uppsala'], ['17', 'Värmland'],
  ['24', 'Västerbotten'], ['22', 'Västernorrland'], ['19', 'Västmanland'], ['14', 'Västra Götaland'],
  ['18', 'Örebro'], ['05', 'Östergötland'],
];
