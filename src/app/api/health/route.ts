import { NextResponse } from 'next/server';
import { getServerCommerceEnv } from '@/lib/env';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createClient();
  const { error } = await supabase.from('categories').select('id').limit(1);
  const commerce = getServerCommerceEnv();

  return NextResponse.json(
    {
      ok: !error,
      status: error ? 'degraded' : 'ok',
      salesEnabled: commerce.salesEnabled,
      service: 'avenleaf',
      database: error ? 'unreachable' : 'connected',
      commerce,
      timestamp: new Date().toISOString(),
    },
    { status: error ? 503 : 200 },
  );
}
