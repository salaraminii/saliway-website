import type { ExampleItem, ExampleTexts } from './ExampleCase';

/**
 * Real client cases (client texts 2027-01-02): index in home.work.items -> index in home.examples.items.
 * 3 = Culture Connect Academy, 1 = HAMED.
 */
// TODO(Salar): list the real SEO changes, for example titles, descriptions, sitemap, speed.
export const WORK_CASES: Record<number, number> = { 3: 1, 1: 2 };

/** A client case in three short parts: before, what we did, after. */
export function CaseParts({ t, item, className = '' }: { t: ExampleTexts; item: ExampleItem; className?: string }) {
  const parts = [
    [t.beforeLabel, item.before],
    [item.builtLabel, item.built],
    [t.afterLabel, item.after],
  ];
  return (
    <div className={className}>
      <dl className="space-y-3">
        {parts.map(([label, text]) => (
          <div key={label}>
            <dt className="font-semibold text-primary">{label}</dt>
            <dd className="mt-0.5">{text}</dd>
          </div>
        ))}
      </dl>
      <CaseQuote quote={item.quote} className="mt-4" />
    </div>
  );
}

/** The client's own words. Empty until the client has approved them in writing (client brief, section 7). */
export function CaseQuote({ quote, className = '' }: { quote?: string; className?: string }) {
  if (!quote) return null;
  return <blockquote className={`border-l-4 border-secondary pl-4 ${className}`}>{quote}</blockquote>;
}
