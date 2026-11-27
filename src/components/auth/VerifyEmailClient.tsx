'use client';

import Link from 'next/link';
import { useState, type SyntheticEvent } from 'react';
import { AuthEmailField, AuthFormShell } from '@/components/auth/AuthFormShell';
import { Button } from '@/components/ui/button';
import { useAsyncAction } from '@/lib/hooks/useAsyncAction';
import { createClient } from '@/lib/supabase/client';

export function VerifyEmailClient({ initialEmail }: { initialEmail: string }) {
  const [email, setEmail] = useState(initialEmail);
  const { pending, error, status, run } = useAsyncAction();

  function handleResend(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;

    void run(async () => {
      const supabase = createClient();
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/library`,
        },
      });
      if (resendError) throw new Error(resendError.message);
      return 'Confirmation email sent. Check your inbox and open the verification link.';
    }, 'Could not resend verification email right now.');
  }

  return (
    <AuthFormShell
      eyebrow="Email Verification"
      title="Confirm your email address"
      description="Verified email ownership is required before digital checkout, library delivery, or PDF downloads."
      errorMessage={error}
      statusMessage={status}
      footer={
        <span>
          Already confirmed?{' '}
          <Link href="/login" className="font-medium text-forest underline underline-offset-4">
            Continue to Sign In
          </Link>
        </span>
      }
    >
      <form onSubmit={handleResend} className="space-y-4">
        <AuthEmailField id="verify-email-input" value={email} onChange={setEmail} />
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? 'Resending...' : 'Resend Confirmation Email'}
        </Button>
      </form>
    </AuthFormShell>
  );
}
