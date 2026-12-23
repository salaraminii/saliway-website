/* eslint-disable @next/next/no-img-element -- ImageResponse draws plain img tags, next/image does not work here */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { routing, SERVICE_PAGES, type AppLocale, type AppPathname, type ServicePage } from '@/i18n/routing';
import { pageInfo, SHARE_PAGES } from '@/lib/pages';
import { PHOTOS, type PhotoName } from '@/lib/photos';
import en from '@/messages/en.json';
import sv from '@/messages/sv.json';

// The picture that comes with a shared link, 1200 x 630: the title of the page and its photo, as at the top of the page.
// Made once, when the site is built. JPEG, because WhatsApp and others do not show very large files.
// Font: Inter (brand guide 10.2), static TTF files in assets/fonts (SIL Open Font License). Brand colors only (4.1).

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => routing.locales.flatMap((locale) => SHARE_PAGES.map(({ name }) => ({ locale, file: `${name}.jpg` })));

const SIZE = { width: 1200, height: 630 };
const PHOTO_WIDTH = 820;
const COLORS = { navy: '#0F1B33', white: '#FFFFFF', accent: '#F59E0B', muted: '#CBD5E1' };

/** Title and one short line, from the same texts as the page. */
function words(m: typeof sv, href: AppPathname): { title: string; line: string } {
  const service = SERVICE_PAGES.indexOf(href as ServicePage);
  if (service >= 0) return { title: m.services.items[service].title, line: m.services.items[service].summary };
  const titles: Partial<Record<AppPathname, string>> = {
    '/services': m.home.services.pricesTitle,
    '/how-it-works': m.home.how.title,
    '/about': m.nav.about,
    '/contact': m.contact.title,
    '/privacy': m.nav.privacy,
  };
  return { title: titles[href] ?? m.home.hero.titleLines.join(' '), line: m.common.eyebrow };
}

/** The same crop as object-fit: cover with the photo's object-position. */
async function photo(name: PhotoName): Promise<string> {
  const { src, position } = PHOTOS[name];
  const image = sharp(join(process.cwd(), 'public', src));
  const { width, height } = await image.metadata();
  const scale = Math.max(PHOTO_WIDTH / width, SIZE.height / height);
  const [w, h] = [Math.max(PHOTO_WIDTH, Math.round(width * scale)), Math.max(SIZE.height, Math.round(height * scale))];
  const [x, y] = position.split(' ').map((p) => parseFloat(p) / 100);
  const area = { left: Math.round((w - PHOTO_WIDTH) * x), top: Math.round((h - SIZE.height) * y), width: PHOTO_WIDTH, height: SIZE.height };
  const buffer = await image.resize(w, h).extract(area).jpeg({ quality: 88, progressive: false }).toBuffer();
  return `data:image/jpeg;base64,${buffer.toString('base64')}`;
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string; file: string }> }) {
  const { locale, file } = await params;
  const page = SHARE_PAGES.find(({ name }) => `${name}.jpg` === file);
  if (!page) return new Response(null, { status: 404 });
  const { title, line } = words((locale as AppLocale) === 'en' ? en : sv, page.href);

  const [bold, medium, logo, picture] = await Promise.all([
    readFile(join(process.cwd(), 'assets/fonts/inter-latin-800-normal.ttf')),
    readFile(join(process.cwd(), 'assets/fonts/inter-latin-500-normal.ttf')),
    readFile(join(process.cwd(), 'public/brand/saliway-logo-small-color.svg'), 'utf8'),
    photo(pageInfo(page.href).photo),
  ]);
  // The small logo in white letters for navy (brand guide 3.2).
  const white = logo.replaceAll(COLORS.navy, COLORS.white);

  const png = await new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: COLORS.navy, fontFamily: 'Inter', position: 'relative' }}>
        <img src={picture} width={PHOTO_WIDTH} height={SIZE.height} alt="" style={{ position: 'absolute', right: 0, top: 0 }} />
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: PHOTO_WIDTH + 2,
            height: SIZE.height,
            background: `linear-gradient(90deg, ${COLORS.navy} 0%, ${COLORS.navy}E6 20%, ${COLORS.navy}00 58%)`,
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '60px 0 64px 72px', width: 700 }}>
          <img src={`data:image/svg+xml;base64,${Buffer.from(white).toString('base64')}`} width={270} height={90} alt="" style={{ marginLeft: -20 }} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ width: 64, height: 8, borderRadius: 4, background: COLORS.accent }} />
            <div style={{ display: 'flex', marginTop: 28, fontSize: title.length > 24 ? 66 : 80, fontWeight: 800, color: COLORS.white, letterSpacing: -2.5, lineHeight: 1.06 }}>
              {title}
            </div>
            <div style={{ display: 'flex', marginTop: 24, fontSize: 30, fontWeight: 500, color: COLORS.muted, lineHeight: 1.35, maxWidth: 500 }}>{line}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...SIZE,
      fonts: [
        { name: 'Inter', data: bold, style: 'normal', weight: 800 },
        { name: 'Inter', data: medium, style: 'normal', weight: 500 },
      ],
    },
  ).arrayBuffer();

  const jpeg = await sharp(Buffer.from(png)).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' } });
}
