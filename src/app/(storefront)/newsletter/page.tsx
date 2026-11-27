import type { Metadata } from 'next';
import { NewsletterSignupCard } from '@/components/editorial/NewsletterSignupCard';
import { PageIntro } from '@/components/editorial/PageIntro';

export const metadata: Metadata = {
  title: 'Editorial Dispatch Newsletter',
  description: 'Subscribe to release notes for new AVENLEAF technical monographs and essays.',
};

export default function NewsletterPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Editorial Dispatch"
        title="Stay Updated on New Editions"
        description="We send quiet, infrequent notes only when new books, second-edition updates, or engineering essays ship."
      />
      <NewsletterSignupCard />
    </div>
  );
}
