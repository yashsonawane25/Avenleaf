import { createClient } from '@supabase/supabase-js';
import type { MetadataRoute } from 'next';
import { getPublicEnv } from '@/lib/env';
import type { Database } from '@/types/database';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { supabaseUrl, supabasePublishableKey, siteUrl } = getPublicEnv();
  const supabase = createClient<Database>(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const [books, categories, collections, bundles, roadmaps, posts, policies] = await Promise.all([
    supabase.from('books').select('slug, updated_at').eq('status', 'published'),
    supabase.from('categories').select('slug, updated_at').eq('is_active', true),
    supabase.from('collections').select('slug, updated_at').eq('status', 'published'),
    supabase.from('bundles').select('slug, updated_at').eq('status', 'published'),
    supabase.from('roadmaps').select('slug, updated_at').eq('status', 'published'),
    supabase.from('blog_posts').select('slug, updated_at').eq('status', 'published'),
    supabase.from('merchant_policies').select('slug, updated_at').eq('is_published', true),
  ]);

  const staticPaths = [
    '',
    '/books',
    '/categories',
    '/collections',
    '/bundles',
    '/roadmaps',
    '/blog',
    '/search',
    '/about',
    '/faq',
    '/contact',
    '/newsletter',
    '/legal',
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: path === '' ? 'daily' : 'weekly',
    priority: path === '' ? 1 : 0.8,
  }));

  const appendRows = (prefix: string, rows: { slug: string; updated_at: string }[] | null) => {
    for (const row of rows ?? []) {
      entries.push({
        url: `${siteUrl}${prefix}/${row.slug}`,
        lastModified: row.updated_at,
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  };

  appendRows('/books', books.data);
  appendRows('/categories', categories.data);
  appendRows('/collections', collections.data);
  appendRows('/bundles', bundles.data);
  appendRows('/roadmaps', roadmaps.data);
  appendRows('/blog', posts.data);
  appendRows('/legal', policies.data);

  return entries;
}
