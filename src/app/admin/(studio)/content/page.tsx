import type { Metadata } from 'next';
import { AdminSettingJsonEditor } from '@/components/admin/AdminSettingsEditor';
import { PageIntro } from '@/components/editorial/PageIntro';
import { requireStaffPage } from '@/lib/auth/guards';
import { getAdminSettingsMap } from '@/lib/queries/admin';

export const metadata: Metadata = {
  title: 'Site Content',
};

export default async function AdminContentPage() {
  await requireStaffPage('content.manage');
  const map = await getAdminSettingsMap();

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Editorial Copy"
        title="Homepage & Banner Content"
        description="Manage announcement ribbons and editorial copy configuration stored in site_settings."
      />
      <AdminSettingJsonEditor
        settingKey="announcement_banner"
        label="Storefront Announcement Banner"
        initialValue={
          map.get('announcement_banner') ?? {
            enabled: true,
            text: 'Inaugural digital editions open for sandbox preview.',
            cta_label: 'Explore Catalogue',
            cta_href: '/books',
          }
        }
      />
    </div>
  );
}
