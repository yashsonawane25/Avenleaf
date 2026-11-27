import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AVENLEAF — Knowledge Without Limits.',
    short_name: 'AVENLEAF',
    description: 'Interactive 3D editorial digital bookstore and technical publishing platform.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F4F1EA',
    theme_color: '#0B3D25',
    icons: [
      {
        src: '/icons/icon-512.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
      },
    ],
  };
}
