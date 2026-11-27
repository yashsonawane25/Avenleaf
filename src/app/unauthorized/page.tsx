import Link from 'next/link';
import { StatusScreen } from '@/components/layout/StatusScreen';

export default function UnauthorizedPage() {
  return (
    <StatusScreen
      code="403 · Access Restricted"
      title="Permission required to view this area"
      description="Your current account session does not hold sufficient privileges for this resource."
      primaryHref="/library"
      primaryLabel="Go to My Library"
      secondaryAction={
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center rounded-full border border-paper-border bg-paper px-5 text-sm font-medium text-ink hover:border-stone/50"
        >
          Switch Account
        </Link>
      }
    />
  );
}
