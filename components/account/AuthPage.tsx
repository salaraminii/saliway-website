import { Check } from 'lucide-react';
import { getMessages } from 'next-intl/server';
import AuthForm from './AuthForm';
import PathLine from './PathLine';

/** The sign-in and sign-up pages: the form on the left, and what the account gives on the right. */
export default async function AuthPage({ mode, locale }: { mode: 'in' | 'up'; locale: 'sv' | 'en' }) {
  const { account, jobs } = await getMessages();
  const { signIn, signUp, consent, code, fresh, errors, why, panel } = account;
  const labels = {
    signIn, signUp, consent, code, fresh, errors,
    privacyLink: jobs.form.privacyLink, newTab: jobs.form.newTab, unavailable: jobs.errors.unavailable,
  };
  const example = jobs.landing.example;

  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-site items-center gap-12 px-5 pt-12 pb-16 lg:min-h-[calc(100svh-77px)] lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:gap-20 lg:px-8 lg:py-16">
        <AuthForm mode={mode} labels={labels} locale={locale} />

        <div className="tint-sky rounded-card p-6 md:p-10">
          <h2 className="type-h2 text-primary">{why.title}</h2>
          <ul className="mt-5 space-y-2.5">
            {why.items.map((item) => (
              <li key={item} className="flex gap-3 font-medium text-primary">
                <Check size={22} strokeWidth={2.5} className="mt-0.5 shrink-0 text-success" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          {/* Invented numbers and an invented ad, clearly marked as an example. */}
          <div className="mt-8 rounded-card bg-white p-5 md:p-7">
            <p className="type-eyebrow text-secondary">{why.example}</p>
            <PathLine
              className="mt-5"
              steps={(['new', 'saved', 'applied', 'interview'] as const).map((key, i) => ({ key, label: panel.groups[key], count: [4, 2, 3, 1][i] }))}
            />
            <div className="mt-6 border-t border-line pt-5">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p className="type-h3 max-w-full break-words hyphens-auto text-primary">{example.headline}</p>
                <span className="tint-sky type-small rounded-control px-3 py-1 font-medium text-primary">{jobs.page.score.replace('{score}', '9')}</span>
              </div>
              <p className="type-small mt-1 text-muted">{example.facts}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
