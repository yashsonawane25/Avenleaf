import Link from 'next/link';
import { StatusScreen } from '@/components/layout/StatusScreen';

export default function AuthErrorPage() {
  return (
    <StatusScreen
      code="Authentication Link Error"
      title="Verification link expired or invalid"
      description="Please request a fresh confirmation or password recovery link from the login page."
      primaryHref="/login"
      primaryLabel="Go to Sign In"
      secondaryAction={
        <Link
          href="/forgot-password"
          className="inline-flex min-h-11 items-center rounded-full border border-paper-border bg-paper px-5 text-sm font-medium text-ink hover:border-stone/50"
        >
          Reset Password
        </Link>
      }
    />
  );
}
