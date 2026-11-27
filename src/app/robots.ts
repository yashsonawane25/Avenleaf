import type { MetadataRoute } from 'next';
import { getPublicEnv } from '@/lib/env';

export default function robots(): MetadataRoute.Robots {
  const { siteUrl } = getPublicEnv();
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/admin/',
          '/api/',
          '/account',
          '/library',
          '/downloads',
          '/orders',
          '/checkout',
          '/reader',
          '/read',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
