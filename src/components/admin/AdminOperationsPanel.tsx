'use client';

import { useState, type SyntheticEvent } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function AdminCouponCreator() {
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'fixed_minor'>('percent');
  const [value, setValue] = useState('15');
  const [busy, setBusy] = useState(false);

  async function handleCreate(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          discountType: type,
          discountValue: Number(value || '10'),
          minOrderMinor: 0,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error ?? 'Failed to create coupon.');
        return;
      }
      setCode('');
      toast.success('Coupon saved. Refresh page to see updated rows.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleCreate}
      className="flex flex-col gap-3 rounded-2xl border border-paper-border bg-paper-elevated p-5 sm:flex-row"
    >
      <Input
        placeholder="CODE25"
        required
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
      />
      <select
        aria-label="Discount type"
        value={type}
        onChange={(e) => setType(e.target.value as 'percent' | 'fixed_minor')}
        className="min-h-11 rounded-xl border border-paper-border bg-paper px-3 text-sm"
      >
        <option value="percent">Percent (%)</option>
        <option value="fixed_minor">Fixed Paise (minor)</option>
      </select>
      <Input type="number" min="1" value={value} onChange={(e) => setValue(e.target.value)} />
      <Button type="submit" disabled={busy} className="shrink-0">
        {busy ? 'Creating...' : 'Create Coupon'}
      </Button>
    </form>
  );
}

export function AdminEntitlementGrantForm({ books }: { books: { id: string; title: string }[] }) {
  const [userId, setUserId] = useState('');
  const [bookId, setBookId] = useState(books[0]?.id ?? '');
  const [busy, setBusy] = useState(false);

  async function handleGrant(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/entitlements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId.trim(), bookId }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error ?? 'Failed to grant license.');
        return;
      }
      setUserId('');
      toast.success('Manual license granted & logged.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleGrant}
      className="flex flex-col gap-3 rounded-2xl border border-paper-border bg-paper-elevated p-5 sm:flex-row"
    >
      <Input
        placeholder="Customer User UUID"
        required
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
      />
      <select
        aria-label="Edition to grant"
        value={bookId}
        onChange={(e) => setBookId(e.target.value)}
        className="min-h-11 rounded-xl border border-paper-border bg-paper px-3 text-sm"
      >
        {books.map((b) => (
          <option key={b.id} value={b.id}>
            {b.title}
          </option>
        ))}
      </select>
      <Button type="submit" disabled={busy} className="shrink-0">
        {busy ? 'Granting...' : 'Grant Access'}
      </Button>
    </form>
  );
}

export function AdminStatusActionButton({
  endpoint,
  method = 'PATCH',
  payload,
  label,
  badgeText,
}: {
  endpoint: string;
  method?: 'PATCH';
  payload: Record<string, unknown>;
  label: string;
  badgeText?: string;
}) {
  const [done, setDone] = useState(false);

  async function handleClick() {
    const res = await fetch(endpoint, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setDone(true);
      toast.success('Action saved to audit log.');
    } else {
      toast.error('Operation requires aal2 MFA verification.');
    }
  }

  return done ? (
    <Badge variant="default">{badgeText ?? 'Updated'}</Badge>
  ) : (
    <Button type="button" size="sm" variant="outline" onClick={() => void handleClick()}>
      {label}
    </Button>
  );
}
