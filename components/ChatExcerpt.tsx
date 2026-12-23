export type ChatTexts = { question: string; answer: string }[];

/** One real question and answer from an assistant we have built, in English on both language versions of the page. */
export default function ChatExcerpt({ chat, className = '' }: { chat: ChatTexts[number]; className?: string }) {
  return (
    <div lang="en" className={`tint-sky flex flex-col justify-center gap-3 rounded-card p-4 text-sm leading-normal lg:p-8 lg:text-base ${className}`}>
      <p className="max-w-[84%] self-end rounded-2xl rounded-br-sm bg-secondary px-4 py-2.5 text-white">{chat.question}</p>
      <p className="max-w-[88%] self-start rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-primary">{chat.answer}</p>
    </div>
  );
}
