'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type SyntheticEvent } from 'react';
import { AuthEmailField, AuthFormShell } from '@/components/auth/AuthFormShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAsyncAction } from '@/lib/hooks/useAsyncAction';
import { createClient } from '@/lib/supabase/client';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { pending, error, run } = useAsyncAction();

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/library`,
        },
      });
      if (signUpError) throw new Error(signUpError.message);

      if (data.user?.email_confirmed_at) {
        router.replace('/library');
        router.refresh();
        return undefined;
      }
      router.push(`/verify-email?email=${encodeURIComponent(email.trim())}`);
      return undefined;
    }, 'Unable to register right now. Please try again.');
  }

  return (
    <AuthFormShell
      eyebrow="New Account"
      title="Create your AVENLEAF account"
      description="Email confirmation is required before sandbox checkout and watermarked PDF delivery."
      errorMessage={error}
      footer={
        <span>
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-forest underline underline-offset-4">
            Sign in
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="reg-name" className="text-xs font-medium text-ink">
            Full Name
          </label>
          <Input
            id="reg-name"
            required
            minLength={2}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

        <AuthEmailField id="reg-email" value={email} onChange={setEmail} />

        <div className="space-y-1.5">
          <label htmlFor="reg-password" className="text-xs font-medium text-ink">
            Password (minimum 8 characters)
          </label>
          <Input
            id="reg-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
          />
        </div>

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? 'Creating account...' : 'Create Account'}
        </Button>
      </form>
    </AuthFormShell>
  );
}
