import type { Step } from '@/components/ProcessSteps';

/** Brand guide 9.8: three steps on one thin line. Each step is a dot. The last dot is orange. */
export default function StepLine({ steps, className = '' }: { steps: Step[]; className?: string }) {
  return (
    <ol className={`grid gap-10 lg:grid-cols-3 lg:gap-12 ${className}`}>
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={step.title} className="relative pl-10 lg:pt-12 lg:pl-0">
            {!last && (
              <span
                aria-hidden
                className="absolute top-6 -bottom-11 left-[9px] w-0.5 bg-secondary-light lg:top-[9px] lg:-right-12 lg:bottom-auto lg:left-5 lg:h-0.5 lg:w-auto"
              />
            )}
            <span aria-hidden className={`absolute top-[3px] left-0 h-5 w-5 rounded-full lg:top-0 ${last ? 'bg-accent' : 'bg-secondary'}`} />
            <h3 className="type-h3 text-primary">{step.title}</h3>
            <p className="mt-1.5 max-w-[34ch]">{step.text}</p>
          </li>
        );
      })}
    </ol>
  );
}
