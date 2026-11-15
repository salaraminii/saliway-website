// Brand guide 9.8: three steps connected by a thin line. Each step is a dot. The last dot is orange.
export type Step = { title: string; text: string };

export default function ProcessSteps({ steps, vertical = false }: { steps: Step[]; vertical?: boolean }) {
  const row = !vertical;
  return (
    <ol className={`grid gap-8 ${row ? 'md:grid-cols-3' : ''}`}>
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={step.title} className={`relative flex gap-5 ${row ? 'md:flex-col' : ''}`}>
            {!last && (
              <span
                aria-hidden
                className={`absolute top-10 -bottom-8 left-[17px] w-0.5 bg-secondary ${
                  row ? 'md:top-[17px] md:right-[-2rem] md:bottom-auto md:left-10 md:h-0.5 md:w-auto' : ''
                }`}
              />
            )}
            <span
              aria-hidden
              className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold ${
                last ? 'bg-accent text-primary' : 'bg-secondary text-white'
              }`}
            >
              {i + 1}
            </span>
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
