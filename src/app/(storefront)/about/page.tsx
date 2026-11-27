import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/editorial/PageIntro';
import { Card, CardContent } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'About AVENLEAF Press',
  description:
    'An independent digital publishing house dedicated to enduring engineering knowledge.',
};

const PILLARS = [
  {
    title: 'Focused Technical Depth',
    body: 'Every AVENLEAF monograph distills real production architecture, security boundaries, and internals into clear, self-contained manuals without filler.',
  },
  {
    title: 'Warm-Paper Reading Craft',
    body: 'We pair tactile 3D book discovery with calm #F4F1EA reading rooms, serif/grotesque discipline, and distraction-free PDF delivery.',
  },
  {
    title: 'Perpetual Buyer Licenses',
    body: 'Unlocked editions remain permanently accessible inside your AVENLEAF Library, including future errata and revision updates.',
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Editorial Philosophy"
        title="Knowledge Without Limits."
        description="AVENLEAF publishes digital monographs, reference field guides, and curated learning roadmaps for engineers and designers who value durable craft."
      />

      <div className="grid gap-6 md:grid-cols-3">
        {PILLARS.map((pillar) => (
          <Card key={pillar.title}>
            <CardContent className="p-6 space-y-2.5">
              <h2 className="font-editorial text-xl font-semibold text-ink">{pillar.title}</h2>
              <p className="text-sm leading-relaxed text-stone-readable">{pillar.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-paper-border bg-paper-elevated p-8">
        <div>
          <h2 className="font-editorial text-2xl font-semibold">Start Exploring Editions</h2>
          <p className="mt-1 text-sm text-stone-readable">
            Browse inaugural systems, database, security, and design engineering books.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/books"
            className="inline-flex min-h-11 items-center rounded-full bg-forest px-5 text-sm font-medium text-white hover:bg-forest-hover"
          >
            Explore Catalogue
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center rounded-full border border-paper-border bg-paper px-5 text-sm font-medium text-ink hover:border-stone/50"
          >
            Contact Press
          </Link>
        </div>
      </div>
    </div>
  );
}
