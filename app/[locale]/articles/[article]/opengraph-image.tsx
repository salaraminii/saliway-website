import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { AppLocale } from '@/i18n/routing';
import en from '@/messages/en.json';
import sv from '@/messages/sv.json';
import { findVisibleArticle, loadArticle } from '@/lib/articles/content';

// Share image of one article, 1200 x 630 (client decision 2026-12-29), for LinkedIn and other links:
// the small color logo, the article title and "Articles · Salar Amini". Same look as app/[locale]/opengraph-image.tsx.

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const MESSAGES = { sv, en } as const;
const pick = (locale: string): AppLocale => (locale === 'en' ? 'en' : 'sv');

function titleOf(locale: string, id: string): string {
  const meta = findVisibleArticle(id);
  return meta ? loadArticle(meta, pick(locale)).title : MESSAGES[pick(locale)].common.brand;
}

export function generateImageMetadata({ params }: { params: { locale: string; article: string } }) {
  return [{ id: 'share', alt: titleOf(params.locale, params.article), size, contentType }];
}

const COLORS = {
  primary: '#0F1B33',
  secondary: '#2563EB',
  secondaryLight: '#93C5FD',
  accent: '#F59E0B',
  bg: '#F8FAFC',
  ink: '#1E293B',
};

export default async function Image({ params }: { params: Promise<{ locale: string; article: string }> }) {
  const { locale, article } = await params;
  const m = MESSAGES[pick(locale)];
  const title = titleOf(locale, article);
  const [bold, medium, logo] = await Promise.all([
    readFile(join(process.cwd(), 'assets/fonts/inter-latin-800-normal.ttf')),
    readFile(join(process.cwd(), 'assets/fonts/inter-latin-500-normal.ttf')),
    readFile(join(process.cwd(), 'public/brand/saliway-logo-small-color.svg')),
  ]);
  const logoSrc = `data:image/svg+xml;base64,${logo.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: COLORS.bg,
          borderTop: `12px solid ${COLORS.accent}`,
          padding: '56px 88px 72px',
          fontFamily: 'Inter',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -160,
            top: -40,
            width: 560,
            height: 560,
            borderRadius: 9999,
            background: COLORS.secondaryLight,
            opacity: 0.2,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse draws a plain img, next/image does not work here */}
        <img src={logoSrc} width={270} height={90} alt="" style={{ marginLeft: -20 }} />
        <div style={{ display: 'flex', fontSize: title.length > 60 ? 62 : 72, fontWeight: 800, color: COLORS.primary, letterSpacing: -2, lineHeight: 1.1, maxWidth: 1020 }}>
          {title}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 30, fontWeight: 500, color: COLORS.ink }}>
          <span style={{ color: COLORS.secondary, marginRight: 16 }}>{m.articles.title}</span>
          <span style={{ marginRight: 16 }}>·</span>
          <span>{m.common.founderName}</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Inter', data: bold, style: 'normal', weight: 800 },
        { name: 'Inter', data: medium, style: 'normal', weight: 500 },
      ],
    },
  );
}
