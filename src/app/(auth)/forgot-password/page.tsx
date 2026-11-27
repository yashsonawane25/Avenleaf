'use client';

import Link from 'next/link';
import { useState, type SyntheticEvent } from 'react';
import { AuthEmailField, AuthFormShell } from '@/components/auth/AuthFormShell';
import { Button } from '@/components/ui/button';
import { useAsyncAction } from '@/lib/hooks/useAsyncAction';
import { createClient } from '@/lib/supabase/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const { pending, error, status, run } = useAsyncAction();

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/confirm?next=/reset-password`,
      });
      if (resetError) throw new Error(resetError.message);
      return 'If an account exists for that email address, a secure password reset link has been sent.';
    }, 'Unable to send reset email right now.');
  }

  return (
    <AuthFormShell
      eyebrow="Password Recovery"
      title="Reset your password"
      description="Enter your registered email address to receive a recovery link."
      errorMessage={error}
      statusMessage={status}
      footer={
        <span>
          Remembered your password?{' '}
          <Link href="/login" className="font-medium text-forest underline underline-offset-4">
            Back to Sign In
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthEmailField id="forgot-email" value={email} onChange={setEmail} />
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? 'Sending...' : 'Send Reset Link'}
        </Button>
      </form>
    </AuthFormShell>
  );
}
