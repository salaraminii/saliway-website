/** The statement in the hero. Its lines come up one after the other, and its full stop is the orange dot from the logo. */
export default function HeroTitle({ lines }: { lines: string[] }) {
  return (
    <h1 className="type-statement">
      {lines.map((line, i) => {
        const last = i === lines.length - 1;
        return (
          <span key={line} className="rise" style={{ '--i': i } as React.CSSProperties}>
            <span>
              {last ? line.replace(/\.$/, '') : `${line} `}
              {last && (
                <>
                  <span className="sr-only">.</span>
                  <span aria-hidden className="ml-[0.07em] inline-block h-[0.17em] w-[0.17em] rounded-full bg-accent" />
                </>
              )}
            </span>
          </span>
        );
      })}
    </h1>
  );
}
