import type { ReactNode } from 'react';
import { AdminStudioShell } from '@/components/admin/AdminStudioShell';
import { requireStaffPage } from '@/lib/auth/guards';

export default async function AdminStudioLayout({ children }: { children: ReactNode }) {
  const session = await requireStaffPage();

  return (
    <AdminStudioShell
      staffEmail={session.user.email ?? 'Staff'}
      roles={session.roles}
      currentAal={session.currentAal}
    >
      {children}
    </AdminStudioShell>
  );
}
