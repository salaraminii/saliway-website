import Image from 'next/image';
import { getMessages, getTranslations } from 'next-intl/server';
import HeaderNav from './HeaderNav';
import { Link } from '@/i18n/navigation';
import { jobsEnabled } from '@/lib/jobs/config';

// Brand guide 9.1: white, 1 px bottom border, sticky. Optional 4 px orange top line (brand guide 6).
export default async function SiteHeader() {
  const nav = await getTranslations('nav');
  const common = await getTranslations('common');
  const services = await getTranslations('services');
  const home = await getTranslations('home');
  const serviceItems = (services.raw('items') as { title: string }[]).map((s) => s.title);

  const promo = (await getMessages()).jobs.promo;

  return (
    // Mobile: full width with the orange top line. Desktop: a floating white card (client mock-up 3, 2026-12-12).
    <header className="sticky top-0 z-40 border-t-4 border-b border-t-accent border-b-line bg-white lg:border-0 lg:bg-transparent lg:px-6 lg:pt-4">
      <div className="mx-auto flex h-16 max-w-site items-center justify-between gap-4 px-5 lg:h-[76px] lg:rounded-2xl lg:border lg:border-line lg:bg-white lg:px-6 lg:shadow-lg">
        {/* Logo only, no extra "Saliway" text (brand guide 3.3, rule 8). 38 px high. */}
        {/* On the home page a click scrolls back to the top (components/SamePageScroll.tsx). */}
        <Link href="/" aria-label={common('brand')} className="shrink-0 rounded-control">
          <Image
            src="/brand/saliway-logo-small-color.svg"
            alt={common('brand')}
            width={96}
            height={32}
            loading="eager"
            unoptimized
            className="h-[38px] w-[114px]"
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
            how: home('how.title'),
          }}
        />
      </div>
    </header>
  );
}
