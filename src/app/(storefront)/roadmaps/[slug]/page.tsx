import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookCard } from '@/components/editorial/BookCard';
import { DIFFICULTY_LABELS, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { getPublishedRoadmaps } from '@/lib/queries/storefront';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const roadmaps = await getPublishedRoadmaps();
  const roadmap = roadmaps.find((r) => r.slug === slug);
  if (!roadmap) return { title: 'Roadmap Not Found' };
  return { title: roadmap.title, description: roadmap.description };
}

export default async function RoadmapDetailPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const roadmaps = await getPublishedRoadmaps();
  const roadmap = roadmaps.find((r) => r.slug === slug);
  if (!roadmap) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Learning Path"
        title={roadmap.title}
        description={roadmap.description}
        backHref="/roadmaps"
        backLabel="All Roadmaps"
        meta={
          <>
            <Badge variant="default">{DIFFICULTY_LABELS[roadmap.difficulty]}</Badge>
            <Badge variant="outline">~{roadmap.estimatedHours} study hours</Badge>
            <Badge variant="secondary">{roadmap.steps.length} milestones</Badge>
          </>
        }
      />

      <ol className="space-y-8">
        {roadmap.steps.map((step) => (
          <li
            key={step.book.id}
            className="grid gap-6 rounded-3xl border border-paper-border bg-paper-elevated p-6 md:grid-cols-12 md:items-center"
          >
            <div className="md:col-span-7 space-y-3">
              <span className="inline-flex rounded-full bg-sage px-3 py-1 font-mono text-xs font-semibold text-forest">
                Milestone 0{step.stepOrder}
              </span>
              <h2 className="font-editorial text-2xl font-semibold text-ink">
                <Link href={`/books/${step.book.slug}`} className="hover:text-forest">
                  {step.book.title}
                </Link>
              </h2>
              {step.milestoneNote ? (
                <p className="text-sm leading-relaxed text-ink/90">{step.milestoneNote}</p>
              ) : null}
              <p className="text-sm text-stone-readable">{step.book.shortDescription}</p>
            </div>
            <div className="md:col-span-5">
              <BookCard book={step.book} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
