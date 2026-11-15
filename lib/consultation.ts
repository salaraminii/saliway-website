// The consultation form: fields, limits and validation (client-brief.md, section 12).
// Pure functions only, so the same code can run on the server and in tests.
import { routing, type AppLocale } from '@/i18n/routing';

// Options from the brief, section 12.
export const COMPANY_SIZES = ['1', '2–9', '10–49', '50+'] as const;
export type CompanySize = (typeof COMPANY_SIZES)[number];

export const LIMITS = { name: 200, email: 254, company: 200, message: 5000 } as const;

export type FieldName = 'name' | 'email' | 'company' | 'message' | 'consent';
export type ErrorCode =
  | 'nameRequired'
  | 'emailRequired'
  | 'emailInvalid'
  | 'messageRequired'
  | 'consentRequired'
  | 'tooLong';
export type FieldErrors = Partial<Record<FieldName, ErrorCode>>;

export type FormState = {
  status: 'idle' | 'invalid' | 'success' | 'failed';
  errors: FieldErrors;
};

export const initialFormState: FormState = { status: 'idle', errors: {} };

export type ConsultationRequest = {
  name: string;
  email: string;
  company: string | null;
  companySize: CompanySize | null;
  message: string;
  consent: true;
  locale: AppLocale;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

export function validateConsultation(formData: FormData): {
  data?: ConsultationRequest;
  errors: FieldErrors;
} {
  const get = (key: string) => {
    const v = formData.get(key);
    return typeof v === 'string' ? v : '';
  };

  const name = oneLine(get('name'));
  const email = oneLine(get('email'));
  const company = oneLine(get('company'));
  const companySize = get('companySize');
  const message = get('message').trim();
  const consent = formData.get('consent') === 'on';
  const locale = get('locale');

  const errors: FieldErrors = {};
  if (!name) errors.name = 'nameRequired';
  else if (name.length > LIMITS.name) errors.name = 'tooLong';

  if (!email) errors.email = 'emailRequired';
  else if (email.length > LIMITS.email || !EMAIL_RE.test(email)) errors.email = 'emailInvalid';

  if (company.length > LIMITS.company) errors.company = 'tooLong';

  if (!message) errors.message = 'messageRequired';
  else if (message.length > LIMITS.message) errors.message = 'tooLong';

  if (!consent) errors.consent = 'consentRequired';

  if (Object.keys(errors).length > 0) return { errors };

  return {
    errors,
    data: {
      name,
      email,
      company: company || null,
      companySize: (COMPANY_SIZES as readonly string[]).includes(companySize)
        ? (companySize as CompanySize)
        : null,
      message,
      consent: true,
      locale: (routing.locales as readonly string[]).includes(locale)
        ? (locale as AppLocale)
        : routing.defaultLocale,
    },
  };
}
