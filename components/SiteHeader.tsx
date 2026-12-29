import Image from 'next/image';
import { getMessages, getTranslations } from 'next-intl/server';
import HeaderNav from './HeaderNav';
import { Link } from '@/i18n/navigation';
import { jobsEnabled } from '@/lib/jobs/config';
import { visibleArticles } from '@/lib/articles/content';

// Brand guide 9.1: white, 1 px bottom border, sticky. Optional 4 px orange top line (brand guide 6).
export default async function SiteHeader() {
  const nav = await getTranslations('nav');
  const common = await getTranslations('common');
  const services = await getTranslations('services');
  const home = await getTranslations('home');
  const serviceItems = (services.raw('items') as { title: string }[]).map((s) => s.title);

  const { jobs, account } = await getMessages();
  const promo = jobs.promo;

  return (
    // One flat white bar on all screens, 76 px high, with a thin line under it (design of 2026-12-23).
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-[76px] max-w-site items-center justify-between gap-3 px-5 lg:px-8">
        {/* Logo only, no extra "Saliway" text (brand guide 3.3, rule 8). The SVG has empty space on its left side:
            the negative margin lines the "S" up with the text below. */}
        {/* On the home page a click scrolls back to the top (components/SamePageScroll.tsx). */}
        <Link href="/" aria-label={common('brand')} className="-ml-[19px] shrink-0 rounded-control">
          <Image
            src="/brand/saliway-logo-small-color.svg"
            alt={common('brand')}
            width={96}
            height={32}
            loading="eager"
            unoptimized
            className="h-[50px] w-[150px]"
          />
        </Link>
        <HeaderNav
          labels={{
            nav: nav('label'),
            services: nav('services'),
            about: nav('about'),
            contact: nav('contact'),
            languageSwitch: nav('languageSwitch'),
            menuOpen: nav('menuOpen'),
            menuClose: nav('menuClose'),
            cta: common('ctaPrimary'),
            serviceItems,
            jobs: jobsEnabled() ? { name: promo.name, badge: promo.badge } : null,
            account: jobsEnabled() ? account.nav : null,
            how: home('how.title'),
            // Only when an approved article exists (client decision 2026-12-29).
            articles: visibleArticles().length ? nav('articles') : undefined,
          }}
        />
      </div>
    </header>
  );
}
