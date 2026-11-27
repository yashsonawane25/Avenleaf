import { Award } from 'lucide-react';
import type { Metadata } from 'next';
import { EmptyShelfState, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { requireAuthenticatedUser } from '@/lib/auth/guards';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Reading Certificates',
};

export default async function CertificatesPage() {
  const user = await requireAuthenticatedUser('/certificates');
  const supabase = await createClient();
  const { data: certs } = await supabase
    .from('certificates')
    .select(
      'id, certificate_code, recipient_name, issued_at, book:books(title), roadmap:roadmaps(title)',
    )
    .eq('user_id', user.id)
    .order('issued_at', { ascending: false });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Verified Credentials"
        title="Completion Certificates"
        description="Issued automatically or by AVENLEAF editorial review upon completing monographs or roadmaps."
      />

      {!certs || certs.length === 0 ? (
        <EmptyShelfState
          title="No certificates issued yet"
          description="Finish a roadmap or edition in your AVENLEAF Library to earn verifiable reading credentials."
          actionHref="/roadmaps"
          actionLabel="Explore Roadmaps"
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {certs.map((cert) => (
            <article
              key={cert.id}
              className="rounded-3xl border border-forest/25 bg-paper-elevated p-6 sm:p-8 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-sage text-forest">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="default">Verified Credential</Badge>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-stone-readable">
                  Issued to {cert.recipient_name}
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-ink">
                  {cert.roadmap?.title ?? cert.book?.title ?? 'AVENLEAF Study Completion'}
                </h2>
              </div>
              <div className="border-t border-paper-border pt-3 flex items-center justify-between font-mono text-xs text-stone-readable">
                <span>Code: {cert.certificate_code}</span>
                <span>{new Date(cert.issued_at).toLocaleDateString('en-IN')}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
