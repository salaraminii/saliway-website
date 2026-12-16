// Centred section title with a short orange line under it and an optional lead
// (client mock-ups "How it works" and "Services", 2026-12-12). The orange line is the logo's line (brand guide 7.4).
export default function SectionHeading({
  id,
  title,
  lead,
  level = 2,
  className = '',
}: {
  id?: string;
  title: string;
  lead?: string;
  level?: 1 | 2;
  className?: string;
}) {
  const Tag = level === 1 ? 'h1' : 'h2';
  return (
    <div className={`mx-auto max-w-3xl text-center ${className}`}>
      <Tag id={id} className={`${level === 1 ? 'type-display' : 'type-h2'} text-primary`}>
        {title}
      </Tag>
      <svg viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true" focusable="false" className="mx-auto mt-3 h-3 w-24">
        <path d="M3 10 C 35 3, 85 3, 117 8" stroke="var(--color-accent)" strokeWidth="5" strokeLinecap="round" fill="none" />
      </svg>
      {/* Balanced lines: no single word alone on the last line of a centred lead (audit 2026-12-15, V-03). */}
      {lead && <p className="type-body-lg mx-auto mt-5 max-w-[60ch] text-balance">{lead}</p>}
    </div>
  );
}
