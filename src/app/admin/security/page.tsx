import type { Metadata } from 'next';
import { AdminMfaPanel } from '@/components/admin/AdminMfaPanel';
import { AdminStudioShell } from '@/components/admin/AdminStudioShell';
import { PageIntro } from '@/components/editorial/PageIntro';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Studio Security & MFA',
};

export default async function AdminSecurityPage() {
  const session = await requireStaffPage(undefined, { allowBeforeMfaSetup: true });
  const supabase = await createClient();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const existingTotp = factors?.totp[0] ?? null;

  return (
    <AdminStudioShell
      staffEmail={session.user.email ?? 'Staff'}
      roles={session.roles}
      currentAal={session.currentAal}
    >
      <PageIntro
        eyebrow="Access Assurance"
        title="Security & MFA Enforcement"
        description="Verify or enroll hardware/TOTP two-factor authentication before performing administrative mutations."
      />
      <AdminMfaPanel
        currentAal={session.currentAal}
        hasVerifiedTotp={session.hasVerifiedTotp}
        existingFactorId={existingTotp?.id ?? null}
      />
    </AdminStudioShell>
  );
}
