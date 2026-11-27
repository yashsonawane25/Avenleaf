import type { Metadata } from 'next';
import { LoginClientForm } from '@/components/auth/LoginClientForm';

export const metadata: Metadata = {
  title: 'Studio Login',
};

export default function AdminLoginPage() {
  return (
    <main className="paper-grain-surface flex min-h-dvh items-center justify-center px-4 py-12">
      <LoginClientForm nextPath="/admin" mode="admin" />
    </main>
  );
}
