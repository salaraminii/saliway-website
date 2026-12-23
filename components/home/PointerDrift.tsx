'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Moves its content a few pixels against the pointer. Only with a mouse, and not when the visitor asks for less motion. */
export default function PointerDrift({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    const area = element?.closest('section');
    if (!element || !area || !matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = area.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        element.style.translate = `${x * -26}px ${y * -16}px`;
      });
    };
    area.addEventListener('pointermove', move);
    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener('pointermove', move);
    };
  }, []);

  return (
    <div ref={ref} className="absolute inset-0 scale-[1.05] transition-[translate] duration-700 ease-out">
      {children}
    </div>
  );
}
