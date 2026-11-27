import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageIntro } from '@/components/editorial/PageIntro';
import { SafeMarkdown } from '@/components/editorial/SafeMarkdown';
import { Badge } from '@/components/ui/badge';
import { getPublishedBlogPosts } from '@/lib/queries/storefront';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const posts = await getPublishedBlogPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return { title: 'Essay Not Found' };
  return {
    title: post.seo_title ?? post.title,
    description: post.seo_description ?? post.excerpt,
  };
}

export default async function BlogPostPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const posts = await getPublishedBlogPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_at ?? undefined,
    publisher: { '@type': 'Organization', name: 'AVENLEAF' },
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageIntro
        eyebrow={post.category?.name ?? 'Journal'}
        title={post.title}
        description={post.excerpt}
        backHref="/blog"
        backLabel="Back to Journal"
        meta={
          <>
            <Badge variant="outline">{post.reading_time_minutes} min read</Badge>
            {post.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                #{tag}
              </Badge>
            ))}
          </>
        }
      />

      <article className="rounded-3xl border border-paper-border bg-paper-elevated p-6 sm:p-10">
        <SafeMarkdown markdown={post.content_markdown} />
      </article>
    </div>
  );
}
