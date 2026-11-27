import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import type {
  BookDetail,
  BookSummary,
  CategoryRow,
  CommerceMode,
  MerchantPolicyRow,
  TocChapter,
} from '@/types/domain';

const BOOK_SUMMARY_COLUMNS = `
  id, slug, title, subtitle, short_description, difficulty, page_count, language,
  file_format, currency, price_minor, compare_at_minor, cover_image_path,
  cover_hex, spine_hex, endpaper_hex, base_tilt_deg, is_featured_orbit,
  orbit_order, is_new_release,
  author:authors(id, name, slug, role_title),
  category:categories(id, name, slug)
`;

interface RawBookRelation {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  short_description: string;
  difficulty: BookSummary['difficulty'];
  page_count: number;
  language: string;
  file_format: string;
  currency: string;
  price_minor: number;
  compare_at_minor: number | null;
  cover_image_path: string | null;
  cover_hex: string;
  spine_hex: string;
  endpaper_hex: string;
  base_tilt_deg: number;
  is_featured_orbit: boolean;
  orbit_order: number;
  is_new_release: boolean;
  author: BookSummary['author'] | BookSummary['author'][] | null;
  category: BookSummary['category'] | BookSummary['category'][] | null;
}

function unwrapSingle<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export function mapBookSummary(row: RawBookRelation): BookSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    shortDescription: row.short_description,
    difficulty: row.difficulty,
    pageCount: row.page_count,
    language: row.language,
    fileFormat: row.file_format,
    currency: row.currency,
    priceMinor: row.price_minor,
    compareAtMinor: row.compare_at_minor,
    coverImagePath: row.cover_image_path,
    coverHex: row.cover_hex,
    spineHex: row.spine_hex,
    endpaperHex: row.endpaper_hex,
    baseTiltDeg: row.base_tilt_deg,
    isFeaturedOrbit: row.is_featured_orbit,
    orbitOrder: row.orbit_order,
    isNewRelease: row.is_new_release,
    author: unwrapSingle(row.author),
    category: unwrapSingle(row.category),
  };
}

export const getPublishedCategories = cache(async (): Promise<CategoryRow[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from('categories')
    .select('id, name, slug, description, icon_name, sort_order, is_active, created_at, updated_at')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  return data ?? [];
});

export const getPublishedBooks = cache(
  async (options?: {
    categorySlug?: string;
    difficulty?: string;
    onlyFree?: boolean;
    orbitOnly?: boolean;
    sort?: 'orbit' | 'newest' | 'price_asc' | 'price_desc';
    limit?: number;
  }): Promise<BookSummary[]> => {
    const supabase = await createClient();
    let query = supabase.from('books').select(BOOK_SUMMARY_COLUMNS).eq('status', 'published');

    if (options?.orbitOnly) {
      query = query.eq('is_featured_orbit', true);
    }
    if (options?.difficulty && options.difficulty !== 'all') {
      query = query.eq('difficulty', options.difficulty as BookSummary['difficulty']);
    }
    if (options?.onlyFree) {
      query = query.eq('price_minor', 0);
    }

    switch (options?.sort) {
      case 'newest':
        query = query.order('published_at', { ascending: false, nullsFirst: false });
        break;
      case 'price_asc':
        query = query.order('price_minor', { ascending: true });
        break;
      case 'price_desc':
        query = query.order('price_minor', { ascending: false });
        break;
      default:
        query = query
          .order('orbit_order', { ascending: true })
          .order('published_at', { ascending: false });
        break;
    }

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const { data } = await query;
    const mapped = (data ?? []).map((item) => mapBookSummary(item as unknown as RawBookRelation));

    if (options?.categorySlug && options.categorySlug !== 'all') {
      return mapped.filter((book) => book.category?.slug === options.categorySlug);
    }
    return mapped;
  },
);

export const getBookDetailBySlug = cache(async (slug: string): Promise<BookDetail | null> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from('books')
    .select(
      `${BOOK_SUMMARY_COLUMNS}, full_description, learning_outcomes, table_of_contents, isbn, license_terms, seo_title, seo_description, seo_keywords, published_at, book_previews(excerpt_markdown, page_count, storage_path), book_versions(id, version_label, changelog, published_at, is_current)`,
    )
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (!data) return null;

  const base = mapBookSummary(data);
  const previewRow = unwrapSingle(
    data.book_previews as unknown as
      | { excerpt_markdown: string | null; page_count: number; storage_path: string | null }
      | { excerpt_markdown: string | null; page_count: number; storage_path: string | null }[]
      | null,
  );
  const versions = Array.isArray(data.book_versions) ? data.book_versions : [];
  const currentVersion = versions.find((v) => v.is_current) ?? versions[0] ?? null;

  const outcomes = Array.isArray(data.learning_outcomes)
    ? data.learning_outcomes.filter((x): x is string => typeof x === 'string')
    : [];
  const toc = Array.isArray(data.table_of_contents)
    ? (data.table_of_contents as unknown as TocChapter[]).filter(
        (c) => typeof c.chapter === 'string' && typeof c.pages === 'string',
      )
    : [];

  return {
    ...base,
    fullDescription: data.full_description,
    learningOutcomes: outcomes,
    tableOfContents: toc,
    isbn: data.isbn,
    licenseTerms: data.license_terms,
    seoTitle: data.seo_title,
    seoDescription: data.seo_description,
    seoKeywords: data.seo_keywords,
    publishedAt: data.published_at,
    preview: previewRow
      ? {
          excerptMarkdown: previewRow.excerpt_markdown,
          pageCount: previewRow.page_count,
          storagePath: previewRow.storage_path,
        }
      : null,
    currentVersion: currentVersion
      ? {
          id: currentVersion.id,
          versionLabel: currentVersion.version_label,
          changelog: currentVersion.changelog,
          publishedAt: currentVersion.published_at,
        }
      : null,
  };
});

export async function searchPublishedCatalog(queryText: string): Promise<BookSummary[]> {
  const cleaned = queryText.trim();
  const books = await getPublishedBooks();
  if (!cleaned) return books;

  const terms = cleaned.toLowerCase().split(/\s+/).filter(Boolean);
  return books.filter((book) => {
    const haystack = [
      book.title,
      book.subtitle ?? '',
      book.shortDescription,
      book.author?.name ?? '',
      book.category?.name ?? '',
    ]
      .join(' ')
      .toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

interface OrderedBookJoin {
  sort_order: number;
  book: unknown;
}

function mapOrderedBooks(rawItems: OrderedBookJoin[] | null | undefined): BookSummary[] {
  if (!Array.isArray(rawItems)) return [];
  return [...rawItems]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((item) => unwrapSingle(item.book as RawBookRelation | RawBookRelation[] | null))
    .filter((b): b is RawBookRelation => Boolean(b))
    .map(mapBookSummary);
}

export const getPublishedCollections = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase
    .from('collections')
    .select(
      `id, title, slug, description, sort_order, collection_items(sort_order, book:books(${BOOK_SUMMARY_COLUMNS}))`,
    )
    .eq('status', 'published')
    .order('sort_order', { ascending: true });

  return (data ?? []).map((col) => ({
    id: col.id,
    title: col.title,
    slug: col.slug,
    description: col.description,
    books: mapOrderedBooks(col.collection_items),
  }));
});

export const getPublishedBundles = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase
    .from('bundles')
    .select(
      `id, title, slug, subtitle, description, currency, price_minor, compare_at_minor, is_featured, bundle_items(sort_order, book:books(${BOOK_SUMMARY_COLUMNS}))`,
    )
    .eq('status', 'published')
    .order('is_featured', { ascending: false });

  return (data ?? []).map((bundle) => ({
    id: bundle.id,
    title: bundle.title,
    slug: bundle.slug,
    subtitle: bundle.subtitle,
    description: bundle.description,
    currency: bundle.currency,
    priceMinor: bundle.price_minor,
    compareAtMinor: bundle.compare_at_minor,
    isFeatured: bundle.is_featured,
    books: mapOrderedBooks(bundle.bundle_items),
  }));
});

export const getPublishedRoadmaps = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase
    .from('roadmaps')
    .select(
      `id, title, slug, description, difficulty, estimated_hours, roadmap_items(step_order, milestone_note, book:books(${BOOK_SUMMARY_COLUMNS}))`,
    )
    .eq('status', 'published');

  return (data ?? []).map((roadmap) => {
    const rawSteps = Array.isArray(roadmap.roadmap_items) ? roadmap.roadmap_items : [];
    const steps = [...rawSteps]
      .sort((a, b) => a.step_order - b.step_order)
      .map((step) => {
        const book = unwrapSingle(
          step.book as unknown as RawBookRelation | RawBookRelation[] | null,
        );
        return book
          ? {
              stepOrder: step.step_order,
              milestoneNote: step.milestone_note,
              book: mapBookSummary(book),
            }
          : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
    return {
      id: roadmap.id,
      title: roadmap.title,
      slug: roadmap.slug,
      description: roadmap.description,
      difficulty: roadmap.difficulty,
      estimatedHours: roadmap.estimated_hours,
      steps,
    };
  });
});

export const getPublishedBlogPosts = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase
    .from('blog_posts')
    .select(
      'id, slug, title, excerpt, content_markdown, tags, reading_time_minutes, seo_title, seo_description, published_at, category:blog_categories(id, name, slug)',
    )
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  return (data ?? []).map((post) => ({
    ...post,
    category: unwrapSingle(
      post.category as unknown as
        | { id: string; name: string; slug: string }
        | { id: string; name: string; slug: string }[]
        | null,
    ),
  }));
});

export const getMerchantPolicy = cache(async (slug: string): Promise<MerchantPolicyRow | null> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from('merchant_policies')
    .select('slug, title, content_markdown, version, is_published, updated_by, updated_at')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();
  return data;
});

export async function getBookPageMetadata(slug: string, previewMode = false) {
  const book = await getBookDetailBySlug(slug);
  if (!book) {
    return { title: previewMode ? 'Sample Not Found' : 'Edition Not Found' };
  }
  return previewMode
    ? {
        title: `Sample Preview: ${book.title}`,
        description: `Read an excerpt from ${book.title} by ${book.author?.name ?? 'AVENLEAF Press'}.`,
      }
    : {
        title: book.seoTitle ?? book.title,
        description: book.seoDescription ?? book.shortDescription,
        keywords: book.seoKeywords,
      };
}

export const getCommerceModeSetting = cache(async (): Promise<CommerceMode> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', 'commerce_mode')
    .eq('is_public', true)
    .maybeSingle();

  const val = (data?.value ?? {}) as Record<string, unknown>;
  return {
    salesEnabled: val['sales_enabled'] === true && process.env['AVENLEAF_SALES_ENABLED'] === 'true',
    paymentAdapter: val['payment_adapter'] === 'razorpay' ? 'razorpay' : 'test',
    emailAdapter: val['email_adapter'] === 'gmail' ? 'gmail' : 'test',
    notice:
      typeof val['notice'] === 'string'
        ? val['notice']
        : 'Sandbox preview mode is active while live Razorpay and Gmail integrations remain paused.',
  };
});
