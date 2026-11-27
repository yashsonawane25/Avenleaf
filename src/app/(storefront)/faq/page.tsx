import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/editorial/PageIntro';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Answers about AVENLEAF digital PDF delivery, licensing, sandbox mode, and reader features.',
};

const FAQS = [
  {
    q: 'How are AVENLEAF books delivered after checkout?',
    a: 'Every book and bundle unlocks instantaneously inside My Library (/library) and our distraction-free browser reader (/reader). Verified owners can also download personal watermarked PDFs.',
  },
  {
    q: 'Why does checkout show Sandbox / Preview Mode right now?',
    a: 'During pre-launch staging (AVENLEAF_SALES_ENABLED=false), live Razorpay and Gmail credentials remain disconnected so no real money is charged. Sandbox orders verify checkout and library fulfillment end-to-end safely.',
  },
  {
    q: 'What is included with buyer watermarking?',
    a: 'Each PDF download is stamped server-side via pdf-lib with your buyer email, order reference, and personal license timestamp—never hosted on public unauthenticated URLs.',
  },
  {
    q: 'Do I receive updated editions when a book is revised?',
    a: 'Yes. Update-eligible titles automatically expose newer versions uploaded by our editorial studio right in your Downloads & Library dashboard.',
  },
  {
    q: 'Can I preview chapters before purchasing?',
    a: 'Yes! Every edition exposes a free sample preview page (/books/[slug]/preview) with table of contents and excerpt chapters.',
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Support"
        title="Frequently Asked Questions"
        description="Everything you need to know about digital editions, watermarking, sandbox checkout, and your reading library."
      />

      <div className="divide-y divide-paper-border rounded-3xl border border-paper-border bg-paper-elevated px-6 sm:px-8">
        {FAQS.map((item) => (
          <details key={item.q} className="group py-5">
            <summary className="cursor-pointer list-none font-editorial text-lg font-semibold text-ink hover:text-forest">
              {item.q}
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-stone-readable">{item.a}</p>
          </details>
        ))}
      </div>

      <p className="mt-8 text-sm text-stone-readable">
        Have a question not covered here?{' '}
        <Link href="/contact" className="font-medium text-forest underline underline-offset-4">
          Write to our editorial support desk
        </Link>
        .
      </p>
    </div>
  );
}
