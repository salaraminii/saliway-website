import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import HeaderNav from './HeaderNav';

// Brand guide 9.1: white, 1 px bottom border, sticky. Optional 4 px orange top line (brand guide 6).
export default async function SiteHeader() {
  const nav = await getTranslations('nav');
  const common = await getTranslations('common');

  return (
    <header className="sticky top-0 z-40 border-t-4 border-b border-t-accent border-b-line bg-white">
      <div className="mx-auto flex h-16 max-w-site items-center justify-between gap-4 px-5 lg:h-[72px] lg:px-8">
        {/* Logo only, no extra "Saliway" text (brand guide 3.3, rule 8). 38 px high. */}
        <Link href="/" className="shrink-0 rounded-control">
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
          }}
        />
      </div>
    </header>
  );
}
