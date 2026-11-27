import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginClientForm } from '@/components/auth/LoginClientForm';
import { getOptionalUser } from '@/lib/auth/guards';
import { sanitizeRedirectPath } from '@/lib/auth/redirects';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to access your AVENLEAF digital library and reader workspace.',
};

export default async function LoginPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const rawNext = typeof sp['next'] === 'string' ? sp['next'] : undefined;
  const nextPath = sanitizeRedirectPath(rawNext, '/library');

  const user = await getOptionalUser();
  if (user?.email_confirmed_at) {
    redirect(nextPath);
  }
  if (user && !user.email_confirmed_at) {
    redirect(`/verify-email?email=${encodeURIComponent(user.email ?? '')}`);
  }

  return <LoginClientForm nextPath={nextPath} />;
}
