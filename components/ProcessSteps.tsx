// Brand guide 9.8: three steps connected by a thin line. Each step is a dot. The last dot is orange.
// Row version (client mock-up "How it works", 2026-12-12): white cards with a numbered dot on the top edge,
// a small flat picture per step, and a dashed arrow from card to card.
import StepArt from './illustrations/StepArt';

export type Step = { title: string; text: string };

/**
 * headingLevel: 3 under a section's h2 (home page), 2 where the steps sit right under the page's h1
 * (How it works), so no heading level is skipped (audit 2026-12-15, A-02). The look stays the same.
 */
export default function ProcessSteps({
  steps,
  vertical = false,
  headingLevel = 3,
}: {
  steps: Step[];
  vertical?: boolean;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  if (vertical) {
    return (
      <ol className="grid gap-8">
        {steps.map((step, i) => {
          const last = i === steps.length - 1;
          return (
            <li key={step.title} className="relative flex gap-5">
              {!last && <span aria-hidden className="absolute top-10 -bottom-8 left-[17px] w-0.5 bg-secondary" />}
              <Dot index={i} last={last} />
              <div>
                <Heading className="type-h3 text-primary">{step.title}</Heading>
                <p className="mt-2">{step.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol className="grid gap-16 pt-7 md:grid-cols-3 md:gap-8 lg:gap-12">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={step.title} className="card-soft reveal relative flex flex-col items-center px-6 pt-12 pb-8 text-center lg:px-8">
            <NumberDot index={i} last={last} />
            {!last && <Connector />}
            <StepArt index={i} className="h-auto w-full max-w-[260px]" />
            <Heading className="type-h3 mt-6 text-primary">{step.title}</Heading>
            {/* Balanced lines, so no word is left alone on the last line (audit 2026-12-15, V-03). */}
            <p className="mt-2 max-w-[34ch] text-balance">{step.text}</p>
          </li>
        );
      })}
    </ol>
  );
}

/** "01", "02", "03" on the top edge of the card: light blue, blue, and orange for the last step. */
function NumberDot({ index, last }: { index: number; last: boolean }) {
  const tone = last ? 'bg-accent text-primary' : index === 0 ? 'bg-secondary-light text-primary' : 'bg-secondary text-white';
  return (
    <span
      aria-hidden
      className={`absolute -top-7 left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full text-lg font-bold shadow-[0_0_0_6px_var(--color-white),0_0_0_7px_var(--color-line)] ${tone}`}
    >
      {String(index + 1).padStart(2, '0')}
    </span>
  );
}

/** Dashed line to the next card: down between the cards on mobile, an arc over the gap from 768 px. */
function Connector() {
  return (
    <>
      <span aria-hidden className="absolute top-full left-1/2 h-16 -translate-x-1/2 border-l-2 border-dashed border-secondary-light md:hidden" />
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 96 40"
        fill="none"
        className="absolute -top-6 hidden h-10 w-24 md:left-[calc(100%-32px)] md:block lg:left-[calc(100%-24px)]"
      >
        <circle cx="6" cy="34" r="3.5" fill="var(--color-secondary)" />
        <path d="M6 34 Q48 -6 88 30" stroke="var(--color-secondary)" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" />
        <path d="M85.5 22.4 L88 30 L80.2 28.3" stroke="var(--color-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );
}

function Dot({ index, last }: { index: number; last: boolean }) {
  return (
    <span
      aria-hidden
      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold ${
        last ? 'bg-accent text-primary' : 'bg-secondary text-white'
      }`}
    >
      {index + 1}
    </span>
  );
}
