import { z } from 'zod';
import { buildPublishedTimestamp, runAdminMutation } from '@/lib/http/admin-api';
import { createClient } from '@/lib/supabase/server';
import { estimateReadingMinutes } from '@/lib/utils/markdown';
import { adminBlogPostSchema } from '@/lib/validation/schemas';

const blogPatchSchema = z.object({
  id: z.uuid(),
  status: z.enum(['draft', 'published', 'scheduled', 'archived']),
});

export function POST(request: Request) {
  return runAdminMutation(
    request,
    'blog.manage',
    adminBlogPostSchema,
    { action: 'blog_post.created', targetType: 'blog_posts' },
    async ({ session, body }) => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('blog_posts')
        .insert({
          slug: body.slug,
          title: body.title,
          excerpt: body.excerpt,
          content_markdown: body.contentMarkdown,
          category_id: body.categoryId ?? null,
          author_id: session.user.id,
          tags: body.tags,
          reading_time_minutes: estimateReadingMinutes(body.contentMarkdown),
          status: body.status,
          ...buildPublishedTimestamp(body.status),
        })
        .select('id, slug, title, status')
        .single();

      if (error) throw new Error(error.message);
      return { targetId: data.id, metadata: { slug: data.slug }, data };
    },
  );
}

export function PATCH(request: Request) {
  return runAdminMutation(
    request,
    'blog.manage',
    blogPatchSchema,
    { action: 'blog_post.status_updated', targetType: 'blog_posts' },
    async ({ body }) => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('blog_posts')
        .update({
          status: body.status,
          ...buildPublishedTimestamp(body.status),
        })
        .eq('id', body.id)
        .select('id, status')
        .single();

      if (error) throw new Error(error.message);
      return { targetId: data.id, metadata: { status: data.status }, data };
    },
  );
}
