'use client';

import { useEffect } from 'react';

/**
 * A link to the page you are already on normally does nothing: the page stays where it was.
 * Site-wide fix (client request 2026-12-12): such a click scrolls to the top of the page,
 * or to the section named after "#". Links to other pages are left to the router.
 */
export default function SamePageScroll() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
      if (url.search !== window.location.search) return;

      const target = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
      if (url.hash && !target) return;

      // The router sees a prevented click and does nothing; we scroll ourselves.
      e.preventDefault();
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const behavior: ScrollBehavior = smooth ? 'smooth' : 'auto';
      if (target) {
        target.scrollIntoView({ behavior, block: 'start' });
        history.replaceState(history.state, '', url.pathname + url.search + url.hash);
      } else {
        window.scrollTo({ top: 0, behavior });
        if (window.location.hash) history.replaceState(history.state, '', url.pathname + url.search);
      }
    }
    // Capture phase: runs before the router's own click handler.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}
