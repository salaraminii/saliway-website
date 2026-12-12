import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ExternalLink } from 'lucide-react';
import { LINKEDIN_URL } from '@/lib/site';

// Brand guide 9.7: navy background, white logo, muted text, light-blue links.
export default async function SiteFooter() {
  const t = await getTranslations('footer');
  const nav = await getTranslations('nav');
  const common = await getTranslations('common');
  const newTab = (await getTranslations('contact'))('form.newTab');

  return (
    <footer className="on-dark bg-primary text-on-dark-muted">
      {/* Extra bottom space on mobile, so the fixed "Book a call" bar never covers the footer. */}
      <div className="mx-auto max-w-site px-5 pt-16 pb-28 lg:px-8 lg:pb-16">
        <div className="flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
          <div>
            {/* 240 px: minimum width with tagline (brand guide 3.3, rule 7) */}
            <Image
              src="/brand/saliway-logo-white.svg"
              alt={common('brand')}
              width={240}
              height={124}
              unoptimized
              className="h-auto w-60"
            />
            <p className="mt-16 max-w-sm">{common('eyebrow')}</p>
          </div>
          <ul className="flex flex-col gap-1">
            <li>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="link-on-dark inline-flex min-h-11 items-center gap-1">
                {common('linkedin')}
                <span className="sr-only"> {newTab}</span>
                <ExternalLink size={14} strokeWidth={2} aria-hidden />
              </a>
            </li>
            <li>
              <Link href="/contact" className="link-on-dark inline-flex min-h-11 items-center">
                {nav('contact')}
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="link-on-dark inline-flex min-h-11 items-center">
                {nav('privacy')}
              </Link>
            </li>
          </ul>
        </div>
        <p className="type-small mt-12">{t('copyright', { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}
