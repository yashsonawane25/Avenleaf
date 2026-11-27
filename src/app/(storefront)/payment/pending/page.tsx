import Link from 'next/link';
import { StatusScreen } from '@/components/layout/StatusScreen';

export default function PaymentPendingPage() {
  return (
    <StatusScreen
      code="Payment Pending"
      title="Awaiting settlement confirmation"
      description="Once settlement is confirmed, purchased titles automatically appear inside My Library."
      primaryHref="/orders"
      primaryLabel="Check Order History"
      secondaryAction={
        <Link
          href="/books"
          className="inline-flex min-h-11 items-center rounded-full border border-paper-border bg-paper px-5 text-sm font-medium text-ink"
        >
          Continue Browsing
        </Link>
      }
    />
  );
}
