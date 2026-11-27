import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/editorial/PageIntro';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Legal & Publishing Policies',
  description: 'Privacy, terms, digital licensing, refunds, and delivery policies for AVENLEAF.',
};

export default async function LegalIndexPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('merchant_policies')
    .select('slug, title, version, updated_at')
    .eq('is_published', true)
    .order('title', { ascending: true });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Merchant Policies"
        title="Legal & Licensing"
        description="Clear, plain-English policies governing privacy, single-reader licensing, refunds, and instant digital delivery."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {(data ?? []).map((policy) => (
          <Link
            key={policy.slug}
            href={`/legal/${policy.slug}`}
            className="rounded-2xl border border-paper-border bg-paper-elevated p-6 transition-colors hover:border-forest/50"
          >
            <span className="font-mono text-[11px] uppercase tracking-wider text-stone-readable">
              Version {policy.version}
            </span>
            <h2 className="mt-1.5 font-editorial text-xl font-semibold text-ink">{policy.title}</h2>
            <p className="mt-2 text-xs font-medium text-forest">Read full policy →</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
