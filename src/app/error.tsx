'use client';

import { Button } from '@/components/ui/button';
import { StatusScreen } from '@/components/layout/StatusScreen';

export default function GlobalErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <StatusScreen
      code="Unexpected Error"
      title="Something interrupted this page"
      description="A recoverable issue occurred while rendering this view. Please retry or return to the catalogue."
      primaryHref="/books"
      primaryLabel="Browse Catalogue"
      secondaryAction={
        <Button type="button" variant="outline" onClick={reset}>
          Try Again
        </Button>
      }
    />
  );
}
