import type { ReactNode } from 'react';

export type PathStep = { key: string; label: string; count: number };

/**
 * The way from a new job to an interview: dots on one thin line, the last one orange (brand guide 9.8, as on the home page).
 * `wrap` turns a step into a button in the account; the sign-in pages show it as a plain picture.
 */
export default function PathLine({ steps, wrap, className = '' }: {
  steps: PathStep[];
  wrap?: (step: PathStep, children: ReactNode, className: string) => ReactNode;
  className?: string;
}) {
  return (
    <ol className={`grid grid-cols-4 ${className}`}>
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        const content = (
          <>
            <span className={`block text-[28px] leading-none font-extrabold tracking-tight md:text-[40px] ${step.count ? 'text-primary' : 'text-muted'}`}>
              {step.count}
            </span>
            <span aria-hidden className={`relative z-10 mt-4 block h-4 w-4 rounded-full ${last ? 'bg-accent' : 'bg-secondary'}`} />
            <span className="mt-2.5 block text-[13px] leading-snug min-[375px]:text-[15px] font-medium text-primary md:text-base">{step.label}</span>
          </>
        );
        const box = 'block w-full rounded-control text-left';
        return (
          <li key={step.key} className="relative min-w-0">
            {!last && <span aria-hidden className="absolute top-[51px] right-0 left-4 h-0.5 bg-secondary-light md:top-[63px]" />}
            {wrap ? wrap(step, content, box) : <div className={box}>{content}</div>}
          </li>
        );
      })}
    </ol>
  );
}
