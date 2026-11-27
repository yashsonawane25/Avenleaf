import { runAdminMutation } from '@/lib/http/admin-api';
import { createClient } from '@/lib/supabase/server';
import { adminPolicySchema } from '@/lib/validation/schemas';

export function PUT(request: Request) {
  return runAdminMutation(
    request,
    'settings.manage',
    adminPolicySchema,
    { action: 'policy.updated', targetType: 'merchant_policies' },
    async ({ session, body }) => {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('merchant_policies')
        .upsert(
          {
            slug: body.slug,
            title: body.title,
            content_markdown: body.contentMarkdown,
            version: body.version,
            is_published: body.isPublished,
            updated_by: session.user.id,
          },
          { onConflict: 'slug' },
        )
        .select('slug, title, version, is_published')
        .single();

      if (error) throw new Error(error.message);
      return { targetId: data.slug, data };
    },
  );
}
