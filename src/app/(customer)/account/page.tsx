import type { Metadata } from 'next';
import { AccountSettingsForm } from '@/components/customer/AccountSettingsForm';
import { PageIntro } from '@/components/editorial/PageIntro';
import { requireAuthenticatedUser } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Account Settings',
};

export default async function AccountSettingsPage() {
  const user = await requireAuthenticatedUser('/account');
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, marketing_opt_in, deletion_requested_at')
    .eq('id', user.id)
    .maybeSingle();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Preferences & Privacy"
        title="Account Settings"
        description="Manage your reader identity, email preferences, and privacy controls."
      />
      <AccountSettingsForm
        email={user.email ?? ''}
        initialFullName={profile?.full_name ?? ''}
        initialMarketingOptIn={profile?.marketing_opt_in ?? false}
        initialDeletionRequestedAt={profile?.deletion_requested_at ?? null}
      />
    </div>
  );
}
