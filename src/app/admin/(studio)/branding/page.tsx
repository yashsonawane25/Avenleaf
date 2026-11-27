import type { Metadata } from 'next';
import { AdminSettingJsonEditor } from '@/components/admin/AdminSettingsEditor';
import { PageIntro } from '@/components/editorial/PageIntro';
import { requireStaffPage } from '@/lib/auth/guards';
import { getAdminSettingsMap } from '@/lib/queries/admin';

export const metadata: Metadata = {
  title: 'Brand Identity',
};

export default async function AdminBrandingPage() {
  await requireStaffPage('content.manage');
  const map = await getAdminSettingsMap();

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Brand Identity"
        title="AVENLEAF Brand & Visual Configuration"
        description="Store brand metadata, tagline, support inbox, and palette tokens."
      />
      <AdminSettingJsonEditor
        settingKey="brand"
        label="Brand Identity Payload"
        initialValue={
          map.get('brand') ?? {
            name: 'AVENLEAF',
            tagline: 'Knowledge Without Limits.',
            support_email: 'support@avenleaf.store',
            default_currency: 'INR',
          }
        }
      />
    </div>
  );
}
