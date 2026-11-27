import type { Metadata } from 'next';
import {
  AdminCouponCreator,
  AdminStatusActionButton,
} from '@/components/admin/AdminOperationsPanel';
import { AdminDataSection } from '@/components/admin/AdminTableCard';
import { Badge } from '@/components/ui/badge';
import { requireStaffPage } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Coupons',
};

export default async function AdminCouponsPage() {
  await requireStaffPage('coupons.manage');
  const supabase = await createClient();
  const { data } = await supabase
    .from('coupons')
    .select('id, code, discount_type, discount_value, used_count, max_uses, is_active')
    .order('created_at', { ascending: false });

  return (
    <AdminDataSection
      eyebrow="Promotions"
      title="Coupons & Discounts"
      description="Create percentage or fixed-paise promotional codes validated server-side during checkout."
      columns={[
        {
          key: 'code',
          header: 'Code',
          render: (r) => <span className="font-mono font-semibold">{r.code}</span>,
        },
        {
          key: 'type',
          header: 'Type',
          render: (r) => <Badge variant="outline">{r.discount_type}</Badge>,
        },
        {
          key: 'value',
          header: 'Value',
          render: (r) => (
            <span className="font-mono">
              {r.discount_type === 'percent'
                ? `${r.discount_value}%`
                : `₹${(r.discount_value / 100).toFixed(0)}`}
            </span>
          ),
        },
        {
          key: 'uses',
          header: 'Redemptions',
          render: (r) => (
            <span className="font-mono text-xs">
              {r.used_count} / {r.max_uses ?? '∞'}
            </span>
          ),
        },
        {
          key: 'toggle',
          header: 'State',
          render: (r) => (
            <AdminStatusActionButton
              endpoint="/api/admin/coupons"
              payload={{ id: r.id, isActive: !r.is_active }}
              label={r.is_active ? 'Disable' : 'Activate'}
              badgeText={r.is_active ? 'Disabled' : 'Active'}
            />
          ),
        },
      ]}
      rows={data ?? []}
      rowKey={(r) => r.id}
      footer={<AdminCouponCreator />}
    />
  );
}
