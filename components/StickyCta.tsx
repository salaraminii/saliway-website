'use client';

import { useEffect, useState } from 'react';
import { Link, usePathname } from '@/i18n/navigation';

/**
 * Mobile only: a "Book a call" bar at the bottom of the screen.
 * One primary button per screen (brand guide 4.3), so the bar hides while
 * another primary button is visible, and on the contact page (the form is there).
 */
export default function StickyCta({ label }: { label: string }) {
  const pathname = usePathname();
  const [otherVisible, setOtherVisible] = useState(true);
  // Job matching is for job seekers, not for companies: no "Book a call" there.
  const onContact = pathname === '/contact' || pathname.startsWith('/jobs');

  useEffect(() => {
    if (onContact) return;
    const buttons = [...document.querySelectorAll<HTMLElement>('main .btn-primary, main [data-cta]')];
    if (buttons.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- result of reading the page (DOM) after navigation
      setOtherVisible(false);
      return;
    }
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setOtherVisible(visible.size > 0);
    });
    buttons.forEach((b) => observer.observe(b));
    return () => observer.disconnect();
  }, [pathname, onContact]);

  const show = !onContact && !otherVisible;

  // Lets the chat button (components/ChatWidget.tsx) sit above the bar while it is shown.
  useEffect(() => {
    document.documentElement.dataset.stickyBar = show ? 'shown' : 'hidden';
  }, [show]);

  if (onContact) return null;

  // <aside>: a landmark, so screen-reader users who move by landmarks also reach the bar (audit 2026-12-15, A-03).
  return (
    <aside
      data-sticky-cta
      className={`fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] transition-[transform,visibility] duration-200 lg:hidden ${
        show ? 'visible translate-y-0' : 'invisible translate-y-full'
      }`}
    >
      <Link href="/contact" className="btn-primary w-full">
        {label}
      </Link>
    </aside>
  );
}
