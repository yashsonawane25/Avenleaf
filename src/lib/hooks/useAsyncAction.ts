'use client';

import { useState } from 'react';

export function useAsyncAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function run(task: () => Promise<string | undefined>, fallbackError: string) {
    setPending(true);
    setError(null);
    setStatus(null);
    try {
      const result = await task();
      if (typeof result === 'string') {
        setStatus(result);
      }
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : fallbackError);
    } finally {
      setPending(false);
    }
  }

  return { pending, error, status, setError, run };
}
