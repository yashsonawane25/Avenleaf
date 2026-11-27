import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageIntro } from '@/components/editorial/PageIntro';
import { SafeMarkdown } from '@/components/editorial/SafeMarkdown';
import { getMerchantPolicy } from '@/lib/queries/storefront';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const policy = await getMerchantPolicy(slug);
  if (!policy) return { title: 'Policy Not Found' };
  return { title: policy.title, description: `${policy.title} for AVENLEAF Digital Press.` };
}

export default async function LegalPolicyPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const policy = await getMerchantPolicy(slug);
  if (!policy) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow={`Policy v${policy.version}`}
        title={policy.title}
        backHref="/legal"
        backLabel="All Policies"
      />
      <article className="rounded-3xl border border-paper-border bg-paper-elevated p-6 sm:p-10">
        <SafeMarkdown markdown={policy.content_markdown} />
      </article>
    </div>
  );
}
