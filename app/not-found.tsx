import type { Metadata } from 'next';
import Link from 'next/link';
import sv from '@/messages/sv.json';
import './globals.css';

// Fallback for paths outside /sv and /en (for example a missing file). Swedish, the default language.
export const metadata: Metadata = { title: `${sv.notFound.title} | ${sv.common.brand}` };

export default function GlobalNotFound() {
  return (
    <html lang="sv">
      <body>
        <main className="mx-auto max-w-site px-5 py-24 lg:px-8">
          <h1 className="type-h2 text-primary">{sv.notFound.title}</h1>
          <p className="mt-4">{sv.notFound.text}</p>
          <Link href="/sv" className="link mt-6 inline-block">
            {sv.notFound.home}
          </Link>
        </main>
      </body>
    </html>
  );
}
