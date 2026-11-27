import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { getPublishedBlogPosts } from '@/lib/queries/storefront';

export const metadata: Metadata = {
  title: 'Editorial Journal',
  description: 'Essays on systems architecture, PostgreSQL, digital craft, and typography.',
};

export default async function BlogIndexPage() {
  const posts = await getPublishedBlogPosts();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="AVENLEAF Journal"
        title="Engineering & Design Essays"
        description="Long-form notes from the studio on resilient backend design, tactile interfaces, and calm technical reading."
      />

      <div className="space-y-6">
        {posts.map((post) => (
          <article
            key={post.id}
            className="rounded-3xl border border-paper-border bg-paper-elevated p-6 sm:p-8 transition-colors hover:border-forest/45"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-readable">
              <div className="flex items-center gap-2">
                <Badge variant="default">{post.category?.name ?? 'Journal'}</Badge>
                <span className="font-mono">{post.reading_time_minutes} min read</span>
              </div>
              {post.published_at ? (
                <time dateTime={post.published_at} className="font-mono">
                  {new Date(post.published_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </time>
              ) : null}
            </div>
            <h2 className="mt-3 font-editorial text-2xl font-semibold text-ink sm:text-3xl">
              <Link href={`/blog/${post.slug}`} className="hover:text-forest">
                {post.title}
              </Link>
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-stone-readable">{post.excerpt}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-paper-muted px-2.5 py-0.5 font-mono text-[11px] text-stone-readable"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <Link
                href={`/blog/${post.slug}`}
                className="text-sm font-medium text-forest hover:underline"
              >
                Read Essay →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
