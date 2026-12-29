'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { ChevronDown, Menu, UserRound, X } from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { useSignedIn } from './account/useSignedIn';
import { rememberScroll } from './LanguageScroll';
import { SERVICE_PAGES, type AppPathname } from '@/i18n/routing';

type Labels = {
  nav: string;
  services: string;
  about: string;
  contact: string;
  languageSwitch: string;
  menuOpen: string;
  menuClose: string;
  cta: string;
  /** The three service names for the Services menu. */
  serviceItems: string[];
  /** Job matching, the free service for job seekers (client request 2026-12-23). Null while it is closed. */
  jobs: { name: string; badge: string } | null;
  /** "Sign in", or "Your account" when the person is signed in (client request 2026-12-23). Null while Job matching is closed. */
  account: { signIn: string; account: string } | null;
  /** "How it works": its own page (client request 2026-12-12). */
  how: string;
  /** "Articles" (client decision 2026-12-29). Missing until an approved article exists. */
  articles?: string;
};

const ITEMS: { href: AppPathname; key: 'services' | 'about' | 'contact' }[] = [
  { href: '/services', key: 'services' },
  { href: '/about', key: 'about' },
  { href: '/contact', key: 'contact' },
];

export default function HeaderNav({ labels }: { labels: Labels }) {
  const pathname = usePathname();
  const locale = useLocale();
  const otherLocale = locale === 'sv' ? 'en' : 'sv';
  const [open, setOpen] = useState(false);
  const signedIn = useSignedIn();
  const accountHref = signedIn ? '/account' : '/account/sign-in';
  const accountLabel = labels.account && (signedIn ? labels.account.account : labels.account.signIn);
  const [servicesOpen, setServicesOpen] = useState(false);
  const servicesRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Services menu (client request 2026-12-12): the word "Services" goes to the Services page;
  // the services open on mouse-over, or with the small arrow next to it (keyboard and touch).
  const hoverOpened = useRef(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const openOnHover = () => {
    window.clearTimeout(closeTimer.current);
    hoverOpened.current = true;
    setServicesOpen(true);
  };
  const closeAfterHover = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      hoverOpened.current = false;
      if (!servicesRef.current?.contains(document.activeElement)) setServicesOpen(false);
    }, 150);
  };
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    panelRef.current?.querySelector<HTMLElement>('a')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  // Services menu: closes on Escape, on a click outside and when focus leaves it.
  useEffect(() => {
    if (!servicesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setServicesOpen(false);
        servicesRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!servicesRef.current?.contains(e.target as Node)) setServicesOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [servicesOpen]);
  // Close the services menu on a new page (state adjusted during render, as React recommends).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setServicesOpen(false);
  }

  const close = () => setOpen(false);
  // Desktop: a short blue bar under the current menu item, on the bottom edge of the header (client mock-up, 2026-12-12).
  // whitespace-nowrap: with "Articles" the menu has five items, so no item may wrap at 1024 px (2026-12-29).
  const bar =
    "relative whitespace-nowrap after:absolute after:inset-x-0 after:-bottom-4 after:h-[3px] after:rounded-full after:bg-secondary after:opacity-0 after:content-['']";
  const current = (href: AppPathname) => (pathname === href ? 'page' : undefined);
  // The Articles item is also current on an article.
  const articlesCurrent = pathname === '/articles' || pathname.startsWith('/articles/') ? 'page' : undefined;

  // Language switch keeps the visitor on the same page (brand guide 11).
  const languageLink = (className: string) => (
    <Link
      href={pathname}
      locale={otherLocale}
      hrefLang={otherLocale}
      lang={otherLocale}
      className={className}
      scroll={false}
      onClick={() => {
        rememberScroll();
        close();
      }}
    >
      {labels.languageSwitch}
    </Link>
  );

  return (
    <>
      {/* Desktop (client mock-up 3, 2026-12-12): links in the middle with a Services menu,
          the language switch as a small pill and "Book a call" as a solid blue button on the right. */}
      <nav aria-label={labels.nav} className="hidden flex-1 items-center lg:flex">
        {/* Smaller gaps between 1024 and 1280 px, so the menu items fit next to the logo and the buttons. */}
        <ul className="mx-auto flex items-center gap-4 whitespace-nowrap xl:gap-9">
          <li
            ref={servicesRef}
            className="relative"
            onMouseEnter={openOnHover}
            onMouseLeave={closeAfterHover}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setServicesOpen(false);
            }}
          >
            <div
              className={`${bar} flex min-h-11 items-center ${pathname.startsWith('/services') ? 'text-secondary after:opacity-100' : 'text-ink'}`}
            >
              <Link
                href="/services"
                aria-current={current('/services')}
                onClick={() => setServicesOpen(false)}
                className="inline-flex min-h-11 items-center font-medium transition-colors hover:text-secondary"
              >
                {labels.services}
              </Link>
              <button
                type="button"
                aria-expanded={servicesOpen}
                aria-controls="services-menu"
                aria-label={labels.services}
                onClick={() => {
                  // A mouse-over has already opened it: the click keeps it open instead of closing it.
                  const keepOpen = hoverOpened.current;
                  hoverOpened.current = false;
                  setServicesOpen((v) => (keepOpen ? true : !v));
                }}
                className="inline-flex h-11 w-7 items-center justify-center rounded-control transition-colors hover:text-secondary"
              >
                <ChevronDown size={18} strokeWidth={2} aria-hidden className={`transition-transform ${servicesOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>
            {/* Padding instead of a margin, so the mouse can move from the word to the menu without closing it. */}
            <div id="services-menu" hidden={!servicesOpen} className="absolute top-full left-1/2 w-72 -translate-x-1/2 pt-3">
              <ul className="rounded-card border border-line bg-white p-2 shadow-lg">
                {labels.serviceItems.map((name, i) => (
                  <li key={name}>
                    <Link
                      href={SERVICE_PAGES[i]}
                      aria-current={current(SERVICE_PAGES[i])}
                      onClick={() => setServicesOpen(false)}
                      className="flex min-h-11 items-center rounded-control px-3 font-medium text-ink hover:bg-bg hover:text-secondary aria-[current=page]:text-secondary"
                    >
                      {name}
                    </Link>
                  </li>
                ))}
                {labels.jobs && (
                  <li className="mt-1 border-t border-line pt-1">
                    <Link
                      href="/jobs"
                      aria-current={current('/jobs')}
                      onClick={() => setServicesOpen(false)}
                      className="flex min-h-11 items-center justify-between gap-3 rounded-control px-3 font-medium text-ink hover:bg-bg hover:text-secondary aria-[current=page]:text-secondary"
                    >
                      {labels.jobs.name}
                      <span className="rounded-full bg-accent px-2.5 py-0.5 text-sm font-bold text-primary">{labels.jobs.badge}</span>
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          </li>
          <li>
            <Link
              href="/how-it-works"
              aria-current={current('/how-it-works')}
              className={`${bar} inline-flex min-h-11 items-center font-medium text-ink transition-colors hover:text-secondary aria-[current=page]:text-secondary aria-[current=page]:after:opacity-100`}
            >
              {labels.how}
            </Link>
          </li>
          {labels.articles && (
            <li>
              <Link
                href="/articles"
                aria-current={articlesCurrent}
                className={`${bar} inline-flex min-h-11 items-center font-medium text-ink transition-colors hover:text-secondary aria-[current=page]:text-secondary aria-[current=page]:after:opacity-100`}
              >
                {labels.articles}
              </Link>
            </li>
          )}
          {ITEMS.filter((item) => item.key !== 'services').map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={current(item.href)}
                className={`${bar} inline-flex min-h-11 items-center font-medium text-ink transition-colors hover:text-secondary aria-[current=page]:text-secondary aria-[current=page]:after:opacity-100`}
              >
                {labels[item.key]}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1 whitespace-nowrap xl:gap-3">
          <Link
            href={pathname}
            locale={otherLocale}
            hrefLang={otherLocale}
            // Same page, same place on it (components/LanguageScroll.tsx).
            scroll={false}
            onClick={rememberScroll}
            className="inline-flex min-h-11 items-center rounded-control px-3 text-[15px] font-medium text-ink transition-colors hover:text-secondary"
          >
            {/* The name a screen reader or voice control hears starts with the visible "SV / EN",
                then the other language's name (WCAG 2.5.3 Label in Name, audit 2026-12-15, A-01). */}
            <span>
              <span className={locale === 'sv' ? 'font-bold text-primary' : ''}>SV</span>
              {' / '}
              <span className={locale === 'en' ? 'font-bold text-primary' : ''}>EN</span>
            </span>
            <span lang={otherLocale} className="sr-only">
              {labels.languageSwitch}
            </span>
          </Link>
          {accountLabel && (
            <Link
              href={accountHref}
              aria-current={pathname.startsWith('/account') ? 'page' : undefined}
              className="inline-flex min-h-11 items-center gap-2 rounded-control px-2 text-[15px] font-medium text-ink transition-colors hover:text-secondary aria-[current=page]:text-secondary"
            >
              <UserRound size={18} strokeWidth={2} aria-hidden />
              {accountLabel}
            </Link>
          )}
          <Link href="/contact" className="btn-blue whitespace-nowrap">
            {labels.cta}
          </Link>
        </div>
      </nav>

      {/* Mobile: the blue button is always in reach here, so there is no second bar at the bottom of the screen.
          The language switch is the last link in the menu. */}
      <div className="flex items-center gap-1 lg:hidden">
        <Link href="/contact" className="btn-blue whitespace-nowrap max-[339px]:hidden">
          {labels.cta}
        </Link>
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-control text-primary"
        >
          {open ? <X size={26} strokeWidth={2} aria-hidden /> : <Menu size={26} strokeWidth={2} aria-hidden />}
          <span className="sr-only">{open ? labels.menuClose : labels.menuOpen}</span>
        </button>
      </div>

      <div
        id="mobile-menu"
        ref={panelRef}
        hidden={!open}
        className="fixed inset-x-0 top-[77px] bottom-0 z-30 overflow-y-auto overscroll-contain bg-white lg:hidden"
      >
        <nav aria-label={labels.nav} className="px-5 pt-4 pb-10">
          <ul>
            {ITEMS.map((item) => (
              <Fragment key={item.href}>
                <li className="border-b border-line">
                  <Link
                    href={item.href}
                    aria-current={current(item.href)}
                    onClick={close}
                    className="type-h3 flex min-h-14 items-center text-primary aria-[current=page]:text-secondary"
                  >
                    {labels[item.key]}
                  </Link>
                </li>
                {item.key === 'services' && labels.jobs && (
                  <li className="border-b border-line">
                    <Link
                      href="/jobs"
                      aria-current={current('/jobs')}
                      onClick={close}
                      className="type-h3 flex min-h-14 items-center gap-3 text-primary aria-[current=page]:text-secondary"
                    >
                      {labels.jobs.name}
                      <span className="rounded-full bg-accent px-2.5 py-0.5 text-sm font-bold text-primary">{labels.jobs.badge}</span>
                    </Link>
                  </li>
                )}
                {item.key === 'services' && (
                  <li className="border-b border-line">
                    <Link
                      href="/how-it-works"
                      aria-current={current('/how-it-works')}
                      onClick={close}
                      className="type-h3 flex min-h-14 items-center text-primary aria-[current=page]:text-secondary"
                    >
                      {labels.how}
                    </Link>
                  </li>
                )}
                {item.key === 'services' && labels.articles && (
                  <li className="border-b border-line">
                    <Link
                      href="/articles"
                      aria-current={articlesCurrent}
                      onClick={close}
                      className="type-h3 flex min-h-14 items-center text-primary aria-[current=page]:text-secondary"
                    >
                      {labels.articles}
                    </Link>
                  </li>
                )}
              </Fragment>
            ))}
            {accountLabel && (
              <li className="border-b border-line">
                <Link href={accountHref} onClick={close} className="type-h3 flex min-h-14 items-center gap-3 text-primary">
                  <UserRound size={22} strokeWidth={2} aria-hidden />
                  {accountLabel}
                </Link>
              </li>
            )}
            <li>{languageLink('type-h3 flex min-h-14 items-center text-primary')}</li>
          </ul>
        </nav>
      </div>
    </>
  );
}
