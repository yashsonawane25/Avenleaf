import { BookOpen, Download } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyShelfState, PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { requireVerifiedCustomer } from '@/lib/auth/guards';
import { getCustomerLibrary } from '@/lib/queries/customer';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'My Library',
  description:
    'Access your unlocked AVENLEAF monographs, web reader progress, and watermarked PDFs.',
};

export default async function CustomerLibraryPage() {
  const user = await requireVerifiedCustomer('/library');
  const supabase = await createClient();
  const library = await getCustomerLibrary(supabase, user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageIntro
        eyebrow="Personal Collection"
        title="My Library"
        description="Read online inside the distraction-free PDF workspace or download personally watermarked copies."
      />

      {library.length === 0 ? (
        <EmptyShelfState
          eyebrow="Empty Library"
          title="No unlocked editions yet"
          description="Explore technical monographs and complete a sandbox checkout or unlock an open-access primer to fill your reading shelf."
          actionHref="/books"
          actionLabel="Explore Catalogue"
          secondaryHref="/bundles"
          secondaryLabel="View Bundles"
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {library.map((item) => {
            const pct = item.progress
              ? Math.min(
                  100,
                  Math.round(
                    (item.progress.current_page / Math.max(1, item.progress.total_pages)) * 100,
                  ),
                )
              : 0;
            return (
              <article
                key={item.entitlementId}
                className="flex flex-col justify-between rounded-2xl border border-paper-border bg-paper-elevated p-5 space-y-5"
              >
                <div className="flex gap-4">
                  <div
                    className="h-28 w-20 shrink-0 overflow-hidden rounded-lg border border-paper-border"
                    style={{ backgroundColor: item.coverHex }}
                  >
                    {item.coverImagePath ? (
                      <img
                        src={item.coverImagePath}
                        alt=""
                        width={80}
                        height={112}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="default">v{item.versionLabel}</Badge>
                      <Badge variant="secondary">{item.categoryName}</Badge>
                    </div>
                    <h2 className="font-editorial text-lg font-semibold leading-snug text-ink">
                      <Link href={`/books/${item.slug}`} className="hover:text-forest">
                        {item.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-stone-readable">{item.authorName}</p>
                    <p className="font-mono text-[10px] text-stone-readable">
                      License {item.licenseCode}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[11px] text-stone-readable">
                    <span>
                      {item.progress
                        ? `Page ${item.progress.current_page} of ${item.progress.total_pages}`
                        : `${item.pageCount} pages`}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-paper-muted">
                    <div className="h-full bg-forest transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 border-t border-paper-border pt-4">
                  <Link
                    href={`/reader/${item.bookId}`}
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-forest px-3 text-xs font-medium text-white hover:bg-forest-hover"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Reader</span>
                  </Link>
                  <a
                    href={`/api/downloads/${item.bookId}`}
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-paper-border bg-paper px-3 text-xs font-medium text-ink hover:border-forest hover:text-forest"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download PDF</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
