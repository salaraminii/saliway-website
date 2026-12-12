'use client';

import type { ReactNode } from 'react';
import { Link, usePathname } from '@/i18n/navigation';

/**
 * The header logo goes to the home page. On the home page itself a link to "/" does nothing,
 * so there it scrolls back to the top instead (client request 2026-12-12).
 */
export default function LogoLink({ label, children }: { label: string; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <Link
      href="/"
      aria-label={label}
      className="shrink-0 rounded-control"
      onClick={(e) => {
        if (pathname !== '/') return;
        e.preventDefault();
        const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
        if (window.location.hash) history.replaceState(history.state, '', window.location.pathname);
      }}
    >
      {children}
    </Link>
  );
}
