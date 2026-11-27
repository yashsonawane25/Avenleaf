import { createClient } from '@/lib/supabase/server';

export async function getAdminSettingsMap(): Promise<Map<string, Record<string, unknown>>> {
  const supabase = await createClient();
  const { data } = await supabase.from('site_settings').select('key, value');
  const map = new Map<string, Record<string, unknown>>();
  for (const row of data ?? []) {
    if (row.value && typeof row.value === 'object' && !Array.isArray(row.value)) {
      map.set(row.key, row.value);
    }
  }
  return map;
}
