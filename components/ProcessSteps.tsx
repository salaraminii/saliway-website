// Brand guide 9.8: three steps connected by a thin line. Each step is a dot. The last dot is orange.
// Row version: each step sits in a light card (layout idea: Jiro "How it Works 01 – Orbit"),
// and the blue line runs from dot to dot through the gaps between the cards.
export type Step = { title: string; text: string };

export default function ProcessSteps({ steps, vertical = false }: { steps: Step[]; vertical?: boolean }) {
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
                <h3 className="type-h3 text-primary">{step.title}</h3>
                <p className="mt-2">{step.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol className="grid gap-8 md:grid-cols-3">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={step.title} className="reveal relative rounded-card border border-line bg-bg p-6 lg:p-8">
            {!last && (
              <>
                {/* Mobile: line in the gap, under the dots, down to the next card */}
                <span aria-hidden className="absolute top-full left-[41px] h-8 w-0.5 bg-secondary md:hidden" />
                {/* Desktop: line right from the dot to the next card */}
                <span aria-hidden className="absolute top-[41px] right-[-2rem] left-[60px] hidden h-0.5 bg-secondary md:block lg:top-[49px] lg:left-[68px]" />
              </>
            )}
            <Dot index={i} last={last} />
            <h3 className="type-h3 mt-6 text-primary">{step.title}</h3>
            <p className="mt-2">{step.text}</p>
          </li>
        );
      })}
    </ol>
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
