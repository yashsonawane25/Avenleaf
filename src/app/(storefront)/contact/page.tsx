import type { Metadata } from 'next';
import { ContactForm } from '@/components/editorial/ContactForm';
import { PageIntro } from '@/components/editorial/PageIntro';

export const metadata: Metadata = {
  title: 'Contact & Support',
  description: 'Reach AVENLEAF Editorial Press for reader support, licensing, and inquiries.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Support Desk"
        title="Contact AVENLEAF"
        description="Questions about an edition, watermark delivery, institutional licensing, or technical feedback? Write to support@avenleaf.store or use the form below."
      />
      <ContactForm />
    </div>
  );
}
