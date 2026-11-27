import { Clock, Compass } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { DIFFICULTY_LABELS, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { getPublishedRoadmaps } from '@/lib/queries/storefront';

export const metadata: Metadata = {
  title: 'Learning Roadmaps',
  description: 'Structured multi-book study tracks from fundamentals to production mastery.',
};

export default async function RoadmapsPage() {
  const roadmaps = await getPublishedRoadmaps();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Guided Study Tracks"
        title="Learning Roadmaps"
        description="Sequenced reading curricula combining AVENLEAF monographs into step-by-step mastery paths."
      />

      <div className="grid gap-6 md:grid-cols-3">
        {roadmaps.map((roadmap) => (
          <Link
            key={roadmap.id}
            href={`/roadmaps/${roadmap.slug}`}
            className="flex flex-col justify-between rounded-2xl border border-paper-border bg-paper-elevated p-6 transition-colors hover:border-forest/50"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="default">
                  <Compass className="mr-1 h-3 w-3" aria-hidden="true" />
                  {DIFFICULTY_LABELS[roadmap.difficulty]}
                </Badge>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-stone-readable">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {roadmap.estimatedHours} hrs
                </span>
              </div>
              <h2 className="mt-4 font-editorial text-2xl font-semibold text-ink">
                {roadmap.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-readable">
                {roadmap.description}
              </p>
            </div>
            <p className="mt-5 font-mono text-xs font-medium text-forest">
              {roadmap.steps.length} milestones →
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
