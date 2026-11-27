'use client';

import { useRouter } from 'next/navigation';
import { useState, type SyntheticEvent } from 'react';
import { AuthFormShell } from '@/components/auth/AuthFormShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAsyncAction } from '@/lib/hooks/useAsyncAction';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const { pending, error, setError, run } = useAsyncAction();

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    void run(async () => {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw new Error(updateError.message);
      router.replace('/library');
      router.refresh();
      return undefined;
    }, 'Unable to update password.');
  }

  return (
    <AuthFormShell
      eyebrow="New Credentials"
      title="Choose a new password"
      description="Enter a strong password of at least 8 characters for your AVENLEAF account."
      errorMessage={error}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="new-password" className="text-xs font-medium text-ink">
            New Password
          </label>
          <Input
            id="new-password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="confirm-password" className="text-xs font-medium text-ink">
            Confirm Password
          </label>
          <Input
            id="confirm-password"
            type="password"
            required
            minLength={8}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repeat password"
          />
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? 'Updating...' : 'Save New Password'}
        </Button>
      </form>
    </AuthFormShell>
  );
}
