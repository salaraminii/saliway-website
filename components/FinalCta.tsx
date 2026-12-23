import { getTranslations } from 'next-intl/server';
import CtaBand from '@/components/photos/CtaBand';

// Every page ends with one clear next step (brand guide 8.5 and 14).
export default async function FinalCta() {
  const t = await getTranslations('cta');
  const common = await getTranslations('common');
  return <CtaBand id="final-cta-title" title={t('title')} text={t('text')} button={common('ctaPrimary')} />;
}
