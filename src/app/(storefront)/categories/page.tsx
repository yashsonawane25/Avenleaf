import {
  ArrowRight,
  BookOpen,
  Compass,
  Cpu,
  Database,
  Layers,
  PenTool,
  Server,
  Shield,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyShelfState, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { getPublishedBooks, getPublishedCategories } from '@/lib/queries/storefront';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Categories',
  description:
    'Explore all eight AVENLEAF publishing disciplines across AI systems, architecture, security, PostgreSQL, DevOps, design, and engineering craft.',
};

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  cpu: Cpu,
  layers: Layers,
  sparkles: Sparkles,
  shield: Shield,
  database: Database,
  server: Server,
  'pen-tool': PenTool,
  compass: Compass,
};

export default async function CategoriesDirectoryPage() {
  const supabase = await createClient();
  const [categories, books, { data: subcategories }] = await Promise.all([
    getPublishedCategories(),
    getPublishedBooks(),
    supabase
      .from('subcategories')
      .select('id, category_id, name, slug')
      .eq('is_active', true)
      .order('sort_order', { ascending: true }),
  ]);

  const countsByCategory = new Map<string, number>();
  for (const book of books) {
    if (book.category?.id) {
      countsByCategory.set(book.category.id, (countsByCategory.get(book.category.id) ?? 0) + 1);
    }
  }

  const subsByCategory = new Map<string, { id: string; name: string; slug: string }[]>();
  for (const sub of subcategories ?? []) {
    const existing = subsByCategory.get(sub.category_id) ?? [];
    existing.push({ id: sub.id, name: sub.name, slug: sub.slug });
    subsByCategory.set(sub.category_id, existing);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Disciplines"
        title="Explore by Category"
        description="Eight curated technical tracks spanning distributed architecture, databases, security, AI systems, DevOps, and editorial web engineering."
        meta={
          <>
            <Badge variant="default">{categories.length} active categories</Badge>
            <Badge variant="secondary">{books.length} published editions</Badge>
          </>
        }
      />

      {categories.length === 0 ? (
        <EmptyShelfState
          title="No active categories published"
          description="Categories will appear here once published in the AVENLEAF catalogue."
          actionHref="/books"
          actionLabel="Browse Catalogue"
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon =
              (category.icon_name ? CATEGORY_ICONS[category.icon_name] : undefined) ?? BookOpen;
            const count = countsByCategory.get(category.id) ?? 0;
            const categorySubs = subsByCategory.get(category.id) ?? [];

            return (
              <article
                key={category.id}
                className="group flex flex-col justify-between rounded-2xl border border-paper-border bg-paper-elevated p-6 transition-colors hover:border-stone/50"
              >
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sage text-forest">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <Badge variant="secondary" className="font-mono">
                      {count} {count === 1 ? 'edition' : 'editions'}
                    </Badge>
                  </div>

                  <h2 className="font-editorial text-xl font-semibold text-ink">
                    <Link
                      href={`/categories/${category.slug}`}
                      className="transition-colors hover:text-forest"
                    >
                      {category.name}
                    </Link>
                  </h2>

                  {category.description ? (
                    <p className="mt-2 text-sm leading-relaxed text-stone-readable">
                      {category.description}
                    </p>
                  ) : null}

                  {categorySubs.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {categorySubs.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/categories/${category.slug}?sub=${sub.slug}`}
                          className="rounded-full border border-paper-border bg-paper px-2.5 py-0.5 font-mono text-[11px] text-stone-readable transition-colors hover:border-forest hover:text-forest"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="mt-6 border-t border-paper-border pt-4">
                  <Link
                    href={`/categories/${category.slug}`}
                    className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-forest transition-colors hover:text-forest-hover"
                  >
                    <span>Explore {category.name}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
