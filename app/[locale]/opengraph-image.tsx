import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import en from '@/messages/en.json';
import sv from '@/messages/sv.json';

// Share image per language, 1200 x 630 (client request 2026-12-14): the tagline as in the hero
// ("AI" in blue with the short orange line), the eyebrow, and the small color logo (brand guide 3.2, no tagline,
// so the Swedish image does not show the English logo tagline twice). Brand colors only (brand guide 4.1).
// Font: Inter (brand guide 10.2), static TTF files in assets/fonts (SIL Open Font License).

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const MESSAGES = { sv, en } as const;
type Locale = keyof typeof MESSAGES;
const pick = (locale: string): Locale => (locale === 'en' ? 'en' : 'sv');

// The alt text follows the language of the page.
export function generateImageMetadata({ params }: { params: { locale: string } }) {
  const m = MESSAGES[pick(params.locale)];
  return [{ id: 'share', alt: `${m.common.brand} – ${m.common.tagline}`, size, contentType }];
}

const COLORS = {
  primary: '#0F1B33',
  secondary: '#2563EB',
  secondaryLight: '#93C5FD',
  accent: '#F59E0B',
  bg: '#F8FAFC',
  ink: '#1E293B',
};

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const m = MESSAGES[pick(locale)];
  const [bold, medium, logo] = await Promise.all([
    readFile(join(process.cwd(), 'assets/fonts/inter-latin-800-normal.ttf')),
    readFile(join(process.cwd(), 'assets/fonts/inter-latin-500-normal.ttf')),
    readFile(join(process.cwd(), 'public/brand/saliway-logo-small-color.svg')),
  ]);
  const logoSrc = `data:image/svg+xml;base64,${logo.toString('base64')}`;

  // "Din väg in i AI" -> "Din väg in i " + "AI"
  const tagline = m.common.tagline;
  const lead = tagline.replace(/AI$/, '').trimEnd();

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
          padding: '64px 88px 80px',
          fontFamily: 'Inter',
          position: 'relative',
        }}
      >
        {/* Soft round shapes, flat light blue as behind the hero */}
        <div
          style={{
            position: 'absolute',
            right: -140,
            top: 0,
            width: 620,
            height: 620,
            borderRadius: 9999,
            background: COLORS.secondaryLight,
            opacity: 0.22,
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 260,
            bottom: -180,
            width: 300,
            height: 300,
            borderRadius: 9999,
            background: COLORS.secondaryLight,
            opacity: 0.16,
          }}
        />

        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse draws a plain img, next/image does not work here */}
        <img src={logoSrc} width={330} height={110} alt="" style={{ marginLeft: -24 }} />

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', fontSize: 112, fontWeight: 800, color: COLORS.primary, letterSpacing: -3, lineHeight: 1.05 }}>
            {/* The image renderer drops a trailing space, so the gap before AI is a margin. */}
            <span style={{ marginRight: 30 }}>{lead}</span>
            <div style={{ display: 'flex', position: 'relative', color: COLORS.secondary }}>
              AI
              <svg
                width="190"
                height="26"
                viewBox="0 0 120 14"
                preserveAspectRatio="none"
                style={{ position: 'absolute', left: -14, bottom: -22 }}
              >
                <path d="M3 10 C 35 3, 85 3, 117 8" stroke={COLORS.accent} strokeWidth="5" strokeLinecap="round" fill="none" />
              </svg>
            </div>
          </div>
          <div style={{ display: 'flex', marginTop: 48, fontSize: 36, fontWeight: 500, color: COLORS.ink, maxWidth: 1040 }}>
            {m.common.eyebrow}
          </div>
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
