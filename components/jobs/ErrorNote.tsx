import { CircleAlert } from 'lucide-react';

export default function ErrorNote({ text }: { text: string | null }) {
  return (
    <div role="alert">
      {text && (
        <p className="field-error">
          <CircleAlert size={18} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
          <span>{text}</span>
        </p>
      )}
    </div>
  );
}
