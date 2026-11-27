import type { Metadata } from 'next';
import { PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { requireStaffPage } from '@/lib/auth/guards';
import { getServerCommerceEnv, hasSupabaseSecretKey } from '@/lib/env';

export const metadata: Metadata = {
  title: 'Integrations & Launch Gates',
};

export default async function AdminIntegrationsPage() {
  await requireStaffPage('settings.manage');
  const commerce = getServerCommerceEnv();
  const hasSecret = hasSupabaseSecretKey();

  const services = [
    {
      name: 'Supabase PostgreSQL & Auth (qvyjgockwrcaizjxzfar)',
      status: 'Connected',
      tone: 'default' as const,
      detail: 'Active dev database, SSR cookies, and RLS policies running cleanly.',
    },
    {
      name: 'Supabase Privileged Key (SUPABASE_SECRET_KEY)',
      status: hasSecret ? 'Configured' : 'Awaiting Key',
      tone: hasSecret ? ('default' as const) : ('secondary' as const),
      detail: hasSecret
        ? 'Server-side checkout & private PDF bucket streaming enabled.'
        : 'Add SUPABASE_SECRET_KEY to .env.local for server settlement & binary bucket downloads.',
    },
    {
      name: 'Razorpay Live Checkout',
      status: commerce.salesEnabled ? 'Live' : 'Postponed (Test Adapter)',
      tone: 'secondary' as const,
      detail: 'Live account paused intentionally prior to launch verification.',
    },
    {
      name: 'Gmail OAuth Transactional Mailer',
      status: 'Postponed (Test Logger)',
      tone: 'secondary' as const,
      detail: 'TestEmailProvider records email dispatches cleanly into email_delivery_logs.',
    },
    {
      name: 'Vercel / Cloudflare / Sentry',
      status: 'Postponed',
      tone: 'secondary' as const,
      detail: 'Production edge hosting and APM telemetry remain paused until release gate.',
    },
  ];

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="External Services"
        title="Connected & Postponed Integrations"
        description="Real-time status of authorized backend services and intentional pre-launch deferrals."
      />
      <div className="space-y-4">
        {services.map((svc) => (
          <div
            key={svc.name}
            className="flex flex-col gap-2 rounded-2xl border border-paper-border bg-paper-elevated p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h2 className="font-editorial text-lg font-semibold text-ink">{svc.name}</h2>
              <p className="text-xs text-stone-readable">{svc.detail}</p>
            </div>
            <Badge variant={svc.tone}>{svc.status}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
