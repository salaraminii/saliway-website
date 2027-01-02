export type ChatTexts = { question: string; answer: string }[];

/** One real question and answer from an assistant we have built. On the Swedish pages it is a translation (ChatNote). */
export default function ChatExcerpt({ chat, className = '' }: { chat: ChatTexts[number]; className?: string }) {
  return (
    <div className={`tint-sky flex flex-col justify-center gap-3 rounded-card p-4 text-sm leading-normal lg:p-8 lg:text-base ${className}`}>
      <p className="max-w-[84%] self-end rounded-2xl rounded-br-sm bg-secondary px-4 py-2.5 text-white">{chat.question}</p>
      <p className="max-w-[88%] self-start rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-primary">{chat.answer}</p>
    </div>
  );
}

/** "Translated from English", under a chat on the Swedish pages. Empty in English, and then nothing shows. */
export function ChatNote({ text, className = '' }: { text: string; className?: string }) {
  return text ? <p className={`type-small text-muted ${className}`}>{text}</p> : null;
}
