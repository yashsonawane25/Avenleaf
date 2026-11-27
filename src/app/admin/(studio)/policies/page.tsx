import type { Metadata } from 'next';
import { AdminPolicyEditor } from '@/components/admin/AdminSettingsEditor';
import { PageIntro } from '@/components/editorial/PageIntro';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Merchant Policies',
};

export default async function AdminPoliciesPage() {
  await requireStaffPage('settings.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('merchant_policies')
    .select('slug, title, content_markdown, version')
    .order('slug', { ascending: true });

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Legal & Trust"
        title="Merchant Policies Editor"
        description="Publish updates to Privacy, Terms, Refunds, Licensing, and Digital Delivery policies."
      />
      <AdminPolicyEditor policies={data ?? []} />
    </div>
  );
}
