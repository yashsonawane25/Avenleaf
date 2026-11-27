'use client';

import { useState, type SyntheticEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function NewsletterSignupCard() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState<string | null>(null);

  async function onSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setConfirmed(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Could not subscribe.');
        return;
      }
      const msg = data.message ?? 'Subscribed!';
      setConfirmed(msg);
      toast.success(msg);
      setEmail('');
    } catch {
      toast.error('Network error while subscribing.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-3xl border border-paper-border bg-paper-elevated p-6 sm:p-8"
    >
      {confirmed ? (
        <p
          role="status"
          className="rounded-xl border border-forest/25 bg-sage/60 px-4 py-3 text-sm text-forest"
        >
          {confirmed}
        </p>
      ) : null}
      <div className="space-y-1.5">
        <label htmlFor="dispatch-email" className="text-xs font-medium text-ink">
          Subscriber Email
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            id="dispatch-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="engineer@company.com"
          />
          <Button type="submit" disabled={loading} className="shrink-0">
            {loading ? 'Joining...' : 'Join Dispatch'}
          </Button>
        </div>
      </div>
    </form>
  );
}
