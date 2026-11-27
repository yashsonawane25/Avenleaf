import Link from 'next/link';
import { StatusScreen } from '@/components/layout/StatusScreen';

export default function PaymentFailedPage() {
  return (
    <StatusScreen
      code="Checkout Interrupted"
      title="Payment was not completed"
      description="No funds were captured and your cart items remain saved safely. You may retry checkout or adjust items."
      primaryHref="/cart"
      primaryLabel="Return to Cart"
      secondaryAction={
        <Link
          href="/contact"
          className="inline-flex min-h-11 items-center rounded-full border border-paper-border bg-paper px-5 text-sm font-medium text-ink"
        >
          Contact Support
        </Link>
      }
    />
  );
}
