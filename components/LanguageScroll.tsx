'use client';

import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { usePathname } from '@/i18n/navigation';

// Switching language keeps you on the same page AND at the same place on it (client request 2026-12-12).
// The language link saves the scroll position just before it navigates; this component puts it back
// once the page in the other language is shown. Sections are the same in both languages.

const KEY = 'saliway-language-scroll';

/** Call from the language link's onClick. */
export function rememberScroll() {
  try {
    const from = document.documentElement.lang;
    sessionStorage.setItem(KEY, JSON.stringify({ y: window.scrollY, from, at: Date.now() }));
  } catch {
    // Private mode without storage: the page then simply opens at the top.
  }
}

export default function LanguageScroll() {
  const pathname = usePathname();
  const locale = useLocale();

  useEffect(() => {
    let saved: { y: number; from: string; at: number } | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    } catch {
      return;
    }
    // Still in the old language: the new page is not shown yet, so wait (keep the saved place).
    if (!saved || saved.from === locale) return;
    sessionStorage.removeItem(KEY);
    if (Date.now() - saved.at > 10_000) return;

    const y = saved.y;
    const put = () => window.scrollTo({ top: y, behavior: 'instant' });
    put();
    // Again after images and fonts settle, so the page does not drift.
    const frame = requestAnimationFrame(put);
    const timer = window.setTimeout(put, 150);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [pathname, locale]);

  return null;
}
