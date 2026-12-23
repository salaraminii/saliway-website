'use client';

// The personal link from an email. The code comes from the part of the address after "#", which the browser never
// sends to a server. We exchange it for a normal sign-in and go on to the account.
import { useEffect, useState } from 'react';
import { LoaderCircle } from 'lucide-react';
import ErrorNote from '@/components/jobs/ErrorNote';
import { post } from '@/components/jobs/labels';
import { Link, useRouter } from '@/i18n/navigation';
import { accountChanged } from './useSignedIn';

type Labels = { title: string; text: string; dead: string; signIn: string; unavailable: string };

export default function LinkEntry({ labels }: { labels: Labels }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stop = false;
    const open = async () => {
      const k = new URLSearchParams(window.location.hash.slice(1)).get('k');
      // No code: a bookmark. The account page knows if the person is signed in.
      if (!k) return router.replace('/account');
      const answer = await post('/api/account', { action: 'link', k });
      if (stop) return;
      if (!answer.ok) return setError(answer.error === 'link' ? labels.dead : labels.unavailable);
      accountChanged();
      router.replace('/account');
    };
    void open();
    return () => {
      stop = true;
    };
  }, [router, labels]);

  if (error) {
    return (
      <div>
        <ErrorNote text={error} />
        <Link href="/account/sign-in" className="btn-primary mt-6">{labels.signIn}</Link>
      </div>
    );
  }
  return (
    <div role="status">
      <h1 className="type-section flex items-center gap-4 text-primary">
        <LoaderCircle size={32} className="shrink-0 animate-spin text-secondary" aria-hidden />
        {labels.title}
      </h1>
      <p className="type-body-lg mt-4">{labels.text}</p>
    </div>
  );
}
