import { STEP_PHOTOS } from '@/lib/photos';
import Photo from './Photo';

export type Step = { title: string; text: string };

/**
 * The three steps as photos on one thin line (brand guide 9.8: each step is a dot, the last dot is orange).
 * row: three widths, for the home page. stairs: every step starts lower than the one before, for "How it works".
 * headingLevel: 3 under a section's h2, 2 right under the page's h1.
 */
export default function StepPhotos({
  steps,
  layout = 'row',
  headingLevel = 3,
  className = '',
}: {
  steps: Step[];
  layout?: 'row' | 'stairs';
  headingLevel?: 2 | 3;
  className?: string;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const stairs = layout === 'stairs';
  const offsets = ['', 'md:mt-14 lg:mt-20', 'md:mt-28 lg:mt-40'];
  return (
    <ol className={`grid gap-12 md:gap-6 lg:gap-8 ${stairs ? 'md:grid-cols-3' : 'md:grid-cols-[1.5fr_1fr_1fr]'} ${className}`}>
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={step.title} className={`lively ${stairs ? offsets[i] : ''}`}>
            <div className={`shot relative rounded-card ${stairs ? 'aspect-[4/3] md:aspect-[4/5]' : 'aspect-[4/3] md:aspect-auto md:h-[300px] lg:h-[380px]'}`}>
              <Photo name={STEP_PHOTOS[i]} sizes={stairs ? '(min-width: 768px) 33vw, 100vw' : i === 0 ? '(min-width: 768px) 43vw, 100vw' : '(min-width: 768px) 29vw, 100vw'} />
            </div>
            <div className="relative mt-6 pl-9">
              <span aria-hidden className={`lively-dot absolute top-[5px] left-0 h-5 w-5 rounded-full lg:top-[7px] ${last ? 'bg-accent' : 'bg-secondary'}`} />
              <Heading className="lively-title type-h3 text-primary">{step.title}</Heading>
              <p className="mt-1.5 max-w-[36ch]">{step.text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
