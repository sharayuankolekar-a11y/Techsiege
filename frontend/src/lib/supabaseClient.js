import { createClient } from '@supabase/supabase-js';

function cleanPublicEnv(rawValue, placeholders = []) {
  const value = (rawValue || '').trim();
  if (!value) return '';
  const lower = value.toLowerCase();
  for (const p of placeholders) {
    if (lower === p.toLowerCase() || lower.startsWith(p.toLowerCase())) {
      return '';
    }
  }
  return value;
}

const supabaseUrl = cleanPublicEnv(import.meta.env.VITE_SUPABASE_URL, [
  'your_supabase_url_here',
  'https://your-project-ref.supabase.co',
]);

const supabasePublishableKey = cleanPublicEnv(
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY,
  [
    'your_supabase_publishable_key_here',
    'your_supabase_anon_key_here',
    'sb_publishable_your_',
    'eyj_your_',
  ]
);

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
