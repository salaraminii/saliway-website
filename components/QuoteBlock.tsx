// Brand guide 9.5: navy background, short orange bar on top, one key message in white.
// Maximum one per page.
export default function QuoteBlock({ text }: { text: string }) {
  return (
    <div className="on-dark bg-primary">
      <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
        <span aria-hidden className="block h-1.5 w-12 rounded-[3px] bg-accent" />
        <p className="type-h2 mt-6 max-w-[28ch] text-white">{text}</p>
      </div>
    </div>
  );
}
