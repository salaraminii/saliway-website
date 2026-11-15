import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Saliway',
    short_name: 'Saliway',
    start_url: '/sv',
    display: 'browser',
    background_color: '#F8FAFC',
    theme_color: '#0F1B33',
    icons: [
      { src: '/brand/saliway-icon-180.png', sizes: '180x180', type: 'image/png' },
      { src: '/brand/saliway-icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
