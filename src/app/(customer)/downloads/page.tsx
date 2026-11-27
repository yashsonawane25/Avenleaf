import { Download, FileCheck2 } from 'lucide-react';
import type { Metadata } from 'next';
import { EmptyShelfState, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { requireVerifiedCustomer } from '@/lib/auth/guards';
import { getCustomerLibrary } from '@/lib/queries/customer';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Downloads & Licenses',
  description: 'Download watermarked editions and audit recent PDF delivery logs.',
};

export default async function DownloadsPage() {
  const user = await requireVerifiedCustomer('/downloads');
  const supabase = await createClient();
  const [library, { data: logs }] = await Promise.all([
    getCustomerLibrary(supabase, user.id),
    supabase
      .from('download_logs')
      .select('id, delivery_type, created_at, book:books(title, slug)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <PageIntro
        eyebrow="Digital Delivery"
        title="Downloads & Watermarks"
        description="Every download is generated securely server-side with your personal license stamp."
      />

      {library.length === 0 ? (
        <EmptyShelfState
          title="No downloadable editions yet"
          description="Purchased books and bundles appear here immediately for watermarked PDF export."
          actionHref="/books"
          actionLabel="Explore Catalogue"
        />
      ) : (
        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-semibold">Available Releases</h2>
          <div className="divide-y divide-paper-border rounded-2xl border border-paper-border bg-paper-elevated">
            {library.map((item) => (
              <div
                key={item.entitlementId}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-editorial text-lg font-semibold text-ink">{item.title}</h3>
                    <Badge variant="default">v{item.versionLabel}</Badge>
                  </div>
                  <p className="font-mono text-xs text-stone-readable">
                    License Code: {item.licenseCode} · Format: PDF
                  </p>
                </div>
                <a
                  href={`/api/downloads/${item.bookId}`}
                  className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-forest px-5 text-xs font-medium text-white hover:bg-forest-hover"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download Watermarked PDF</span>
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-semibold">Recent Delivery Activity</h2>
        <div className="rounded-2xl border border-paper-border bg-paper-elevated p-5">
          {logs && logs.length > 0 ? (
            <ul className="divide-y divide-paper-border text-sm">
              {logs.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <span className="flex items-center gap-2 font-medium text-ink">
                    <FileCheck2 className="h-4 w-4 text-forest" aria-hidden="true" />
                    {entry.book.title}
                  </span>
                  <div className="flex items-center gap-3 font-mono text-xs text-stone-readable">
                    <Badge variant="secondary">{entry.delivery_type}</Badge>
                    <span>{new Date(entry.created_at).toLocaleString('en-IN')}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-stone-readable">
              No download or reader stream events recorded yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
