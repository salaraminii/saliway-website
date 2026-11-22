import { Plus } from 'lucide-react';

export type FaqItem = { q: string; a: string };

// Native <details>: works with keyboard and screen readers, no JavaScript.
// onWhite: inside a white card (light gray items). Otherwise on the gray page background (white items with a border).
export default function FaqList({
  items,
  className = '',
  onWhite = true,
}: {
  items: FaqItem[];
  className?: string;
  onWhite?: boolean;
}) {
  const box = onWhite ? 'bg-bg' : 'border border-line bg-white';
  return (
    <ul className={`space-y-3 ${className}`}>
      {items.map((item) => (
        <li key={item.q}>
          <details className={`group rounded-control ${box}`}>
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 font-medium text-primary [&::-webkit-details-marker]:hidden">
              {item.q}
              <Plus
                size={20}
                strokeWidth={2}
                aria-hidden
                className="shrink-0 text-secondary transition-transform group-open:rotate-45"
              />
            </summary>
            <p className="px-4 pb-4">{item.a}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
