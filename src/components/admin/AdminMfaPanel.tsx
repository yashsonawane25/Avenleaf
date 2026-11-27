'use client';

import { ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, type SyntheticEvent } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';

export function AdminMfaPanel({
  currentAal,
  hasVerifiedTotp,
  existingFactorId,
}: {
  currentAal: string | null;
  hasVerifiedTotp: boolean;
  existingFactorId: string | null;
}) {
  const router = useRouter();
  const [factorId, setFactorId] = useState(existingFactorId);
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleStartEnrollment() {
    setBusy(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: `AVENLEAF Studio ${new Date().toISOString().slice(0, 10)}`,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      setFactorId(data.id);
      setQrSvg(data.totp.qr_code);
      setSecret(data.totp.secret);
      toast.success('Scan the QR code in your authenticator app and enter the 6-digit code.');
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyCode(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!factorId || !code.trim()) return;
    setBusy(true);
    try {
      const supabase = createClient();
      const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({ factorId });
      if (chErr) {
        toast.error(chErr.message);
        return;
      }
      const { error: verErr } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.id,
        code: code.trim(),
      });
      if (verErr) {
        toast.error(verErr.message);
        return;
      }
      toast.success('MFA verified (aal2). Unlocking Admin Studio.');
      router.replace('/admin');
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-paper-border bg-paper-elevated p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-forest" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-semibold">
              Two-Factor Authentication (TOTP)
            </h2>
          </div>
          <Badge variant={currentAal === 'aal2' ? 'default' : 'dark'}>
            Session Assurance: {currentAal ?? 'aal1'}
          </Badge>
        </div>

        <p className="text-sm text-stone-readable">
          Admin Studio mutations and `/api/admin/*` routes strictly require a verified `aal2` MFA
          claim alongside a staff assignment in `public.user_roles`.
        </p>

        {!hasVerifiedTotp && !qrSvg ? (
          <Button type="button" disabled={busy} onClick={handleStartEnrollment}>
            {busy ? 'Generating TOTP Secret...' : 'Enroll Authenticator App (TOTP)'}
          </Button>
        ) : null}

        {qrSvg ? (
          <div className="rounded-2xl border border-paper-border bg-paper p-5 space-y-3">
            <p className="text-xs font-medium text-ink">
              1. Scan this QR code in Google Authenticator, 1Password, or Bitwarden:
            </p>
            <img
              src={qrSvg}
              alt="TOTP Enrollment QR Code"
              width={180}
              height={180}
              className="rounded-xl border border-paper-border bg-white p-2"
            />
            {secret ? (
              <p className="font-mono text-xs text-stone-readable break-all">
                Manual secret: {secret}
              </p>
            ) : null}
          </div>
        ) : null}

        {factorId && currentAal !== 'aal2' ? (
          <form onSubmit={handleVerifyCode} className="max-w-sm space-y-3 pt-2">
            <label htmlFor="mfa-code" className="text-xs font-medium text-ink">
              Enter 6-digit TOTP Code to Elevate to aal2
            </label>
            <div className="flex gap-2">
              <Input
                id="mfa-code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
              />
              <Button type="submit" disabled={busy}>
                {busy ? 'Verifying...' : 'Verify'}
              </Button>
            </div>
          </form>
        ) : null}

        {currentAal === 'aal2' ? (
          <p className="rounded-xl border border-forest/25 bg-sage/55 px-4 py-3 text-xs font-medium text-forest">
            Active `aal2` verified staff session. All Admin Studio endpoints are unlocked.
          </p>
        ) : null}
      </div>
    </div>
  );
}
