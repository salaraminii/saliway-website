'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Round "back to top" button, right above the chat button (client request 2026-12-12).
 * It appears after the visitor has scrolled down one screen. Position: .back-to-top in globals.css.
 */
export default function BackToTop({ label }: { label: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      hidden={!show}
      onClick={() => {
        const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
        // The button hides at the top, so keyboard focus starts again from the beginning of the page.
        (document.activeElement as HTMLElement | null)?.blur();
      }}
      className="back-to-top fixed right-[22px] z-20 flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-primary shadow-lg transition-colors hover:border-secondary hover:text-secondary focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-secondary lg:right-[30px]"
    >
      <ArrowUp size={20} strokeWidth={2} aria-hidden />
    </button>
  );
}
