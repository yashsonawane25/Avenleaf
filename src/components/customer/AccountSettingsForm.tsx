'use client';

import { useState, type SyntheticEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function AccountSettingsForm({
  email,
  initialFullName,
  initialMarketingOptIn,
  initialDeletionRequestedAt,
}: {
  email: string;
  initialFullName: string;
  initialMarketingOptIn: boolean;
  initialDeletionRequestedAt: string | null;
}) {
  const [fullName, setFullName] = useState(initialFullName);
  const [marketingOptIn, setMarketingOptIn] = useState(initialMarketingOptIn);
  const [deletionRequestedAt, setDeletionRequestedAt] = useState(initialDeletionRequestedAt);
  const [saving, setSaving] = useState(false);

  async function handleSave(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, marketingOptIn }),
      });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) {
        toast.error(data.error ?? 'Unable to update profile.');
        return;
      }
      toast.success(data.message ?? 'Profile updated.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeletionRequest() {
    setSaving(true);
    try {
      const response = await fetch('/api/account/profile', { method: 'DELETE' });
      const data = (await response.json()) as {
        deletionRequestedAt?: string;
        message?: string;
        error?: string;
      };
      if (!response.ok) {
        toast.error(data.error ?? 'Could not request deletion.');
        return;
      }
      setDeletionRequestedAt(data.deletionRequestedAt ?? new Date().toISOString());
      toast.success(data.message ?? 'Deletion request recorded.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-3xl border border-paper-border bg-paper-elevated p-6 sm:p-8"
      >
        <div className="space-y-1.5">
          <label htmlFor="acc-email" className="text-xs font-medium text-ink">
            Verified Email Address
          </label>
          <Input id="acc-email" value={email} disabled />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="acc-name" className="text-xs font-medium text-ink">
            Display Name (also used on watermarks & certificates)
          </label>
          <Input
            id="acc-name"
            required
            minLength={2}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>

        <label className="flex items-center gap-3 text-sm text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={marketingOptIn}
            onChange={(e) => setMarketingOptIn(e.target.checked)}
            className="h-4 w-4 accent-forest"
          />
          <span>Receive occasional editorial release dispatches</span>
        </label>

        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Account Preferences'}
        </Button>
      </form>

      <div className="rounded-3xl border border-paper-border bg-paper-elevated p-6 sm:p-8 space-y-3">
        <h2 className="font-editorial text-xl font-semibold text-ink">Privacy & Account Data</h2>
        <p className="text-sm text-stone-readable">
          Request GDPR/DPDP account erasure if you wish to close your AVENLEAF account and retain
          only legally required audit ledgers.
        </p>
        {deletionRequestedAt ? (
          <p className="font-mono text-xs text-forest">
            Deletion request recorded on {new Date(deletionRequestedAt).toLocaleString('en-IN')}.
          </p>
        ) : (
          <Button type="button" variant="outline" disabled={saving} onClick={handleDeletionRequest}>
            Request Account Deletion
          </Button>
        )}
      </div>
    </div>
  );
}
