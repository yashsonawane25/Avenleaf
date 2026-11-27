import Link from 'next/link';
import { StatusScreen } from '@/components/layout/StatusScreen';

export default async function PaymentSuccessPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await props.searchParams;
  const orderNumber = typeof sp['order'] === 'string' ? sp['order'] : '';
  const orderId = typeof sp['id'] === 'string' ? sp['id'] : '';

  return (
    <StatusScreen
      code={orderNumber ? `Order ${orderNumber} · Unlocked` : 'Fulfillment Complete'}
      title="Your digital library is ready"
      description="All editions in your order have been unlocked for distraction-free browser reading and watermarked PDF download."
      primaryHref="/library"
      primaryLabel="Open My Library"
      secondaryAction={
        orderId ? (
          <Link
            href={`/orders/${encodeURIComponent(orderId)}`}
            className="inline-flex min-h-11 items-center rounded-full border border-paper-border bg-paper px-5 text-sm font-medium text-ink"
          >
            View Receipt
          </Link>
        ) : undefined
      }
    />
  );
}
