import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { VerifyEmailClient } from '@/components/auth/VerifyEmailClient';
import { getOptionalUser } from '@/lib/auth/guards';

export const metadata: Metadata = {
  title: 'Verify Email',
  description: 'Confirm your email address to unlock your AVENLEAF Library and checkout.',
};

export default async function VerifyEmailPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const user = await getOptionalUser();
  if (user?.email_confirmed_at) {
    redirect('/library');
  }

  const initialEmail = user?.email ?? (typeof sp['email'] === 'string' ? sp['email'] : '');

  return <VerifyEmailClient initialEmail={initialEmail} />;
}
