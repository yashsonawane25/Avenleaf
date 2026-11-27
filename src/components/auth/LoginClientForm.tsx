'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type SyntheticEvent } from 'react';
import { AuthEmailField, AuthFormShell, AuthPasswordField } from '@/components/auth/AuthFormShell';
import { Button } from '@/components/ui/button';
import { useAsyncAction } from '@/lib/hooks/useAsyncAction';
import { createClient } from '@/lib/supabase/client';

export function LoginClientForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { pending, error, status, setError, run } = useAsyncAction();

  function handlePasswordLogin(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        if (signInError.message.toLowerCase().includes('confirm')) {
          router.push(`/verify-email?email=${encodeURIComponent(email.trim())}`);
          return undefined;
        }
        throw new Error(signInError.message);
      }

      if (!data.user.email_confirmed_at) {
        router.push(`/verify-email?email=${encodeURIComponent(data.user.email ?? email.trim())}`);
        return undefined;
      }

      router.replace(nextPath);
      router.refresh();
      return undefined;
    }, 'Unable to sign in right now. Please try again.');
  }

  function handleMagicLink() {
    if (!email.trim()) {
      setError('Enter your email address first to receive a sign-in link.');
      return;
    }
    void run(async () => {
      const supabase = createClient();
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (otpError) throw new Error(otpError.message);
      return 'A one-time verification link has been dispatched to your email inbox.';
    }, 'Unable to send one-time verification link.');
  }

  return (
    <AuthFormShell
      eyebrow="Reader Access"
      title="Sign in to AVENLEAF"
      description="Access your purchased books, watermarked downloads, bookmarks, and private notes."
      errorMessage={error}
      statusMessage={status}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            New reader?{' '}
            <Link href="/register" className="font-medium text-forest underline underline-offset-4">
              Create account
            </Link>
          </span>
          <Link href="/forgot-password" className="font-medium text-ink hover:text-forest">
            Forgot password?
          </Link>
        </div>
      }
    >
      <form onSubmit={handlePasswordLogin} className="space-y-4">
        <AuthEmailField id="login-email" value={email} onChange={setEmail} />
        <AuthPasswordField
          id="login-password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
        />

        <div className="space-y-2.5 pt-1">
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? 'Signing in...' : 'Sign In with Password'}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={handleMagicLink}
            className="w-full"
          >
            Send One-Time Email Link
          </Button>
        </div>
      </form>
    </AuthFormShell>
  );
}
