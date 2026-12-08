import { createClient } from '@supabase/supabase-js';

// These are public (publishable) values, safe to ship inside the app bundle.
// They can be overridden with VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ?? 'https://dyzyljbgoylopmvnzqmw.supabase.co';
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'sb_publishable_eBH-vno1ngYJBlX9iC7OgQ_mmL_vMIz';

export const BOARD_BUCKET = 'board-images';
export const BOARD_TABLE = 'board_items';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
