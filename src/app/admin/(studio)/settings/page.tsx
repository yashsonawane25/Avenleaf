import type { Metadata } from 'next';
import { AdminSettingJsonEditor } from '@/components/admin/AdminSettingsEditor';
import { PageIntro } from '@/components/editorial/PageIntro';
import { requireStaffPage } from '@/lib/auth/guards';
import { getAdminSettingsMap } from '@/lib/queries/admin';

export const metadata: Metadata = {
  title: 'Platform Settings',
};

export default async function AdminSettingsPage() {
  await requireStaffPage('settings.manage');
  const map = await getAdminSettingsMap();

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Runtime Controls"
        title="Commerce & System Settings"
        description="Control public storefront notices. Live payment activation stays guarded by AVENLEAF_SALES_ENABLED."
      />
      <AdminSettingJsonEditor
        settingKey="commerce_mode"
        label="Commerce Mode & Adapter Flags"
        initialValue={
          map.get('commerce_mode') ?? {
            sales_enabled: false,
            payment_adapter: 'test',
            email_adapter: 'test',
          }
        }
      />
    </div>
  );
}
