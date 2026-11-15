import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

// Every page ends with one clear next step (brand guide 8.5 and 14).
export default async function FinalCta() {
  const t = await getTranslations('cta');
  const common = await getTranslations('common');

  return (
    <section aria-labelledby="final-cta-title" className="border-t border-line bg-white">
      <div className="mx-auto max-w-site px-5 py-16 lg:px-8 lg:py-24">
        <div className="max-w-[60ch]">
          <h2 id="final-cta-title" className="type-h2 text-primary">
            {t('title')}
          </h2>
          <p className="type-body-lg mt-4">{t('text')}</p>
          <Link href="/contact" className="btn-primary mt-8">
            {common('ctaPrimary')}
          </Link>
        </div>
      </div>
    </section>
  );
}
