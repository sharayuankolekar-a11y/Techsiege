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
]).replace(/\/+$/, '');

const supabasePublishableKey = cleanPublicEnv(
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY,
  [
    'your_supabase_publishable_key_here',
    'your_supabase_anon_key_here',
    'sb_publishable_your_',
    'eyj_your_',
  ]
);

const RENDER_FRONTEND_HOST = 'sharayuankolekar-a11y-techsiege.onrender.com';
const RENDER_FRONTEND_ORIGIN = `https://${RENDER_FRONTEND_HOST}`;
const RENDER_BACKEND_URL = 'https://accessibility-bridge-backend.onrender.com';
let loggedMissingApiUrl = false;

export function getOAuthRedirectUrl() {
  if (typeof window === 'undefined') {
    return `${RENDER_FRONTEND_ORIGIN}/login`;
  }
  if (window.location?.hostname === RENDER_FRONTEND_HOST) {
    return `${RENDER_FRONTEND_ORIGIN}/login`;
  }
  return `${window.location.origin}/login`;
}

export function resolveApiBaseUrl() {
  const configured = (import.meta.env.VITE_API_BASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  if (configured) {
    return configured;
  }

  if (
    typeof window !== 'undefined' &&
    window.location?.hostname === RENDER_FRONTEND_HOST
  ) {
    if (!loggedMissingApiUrl) {
      loggedMissingApiUrl = true;
      console.warn(
        '[Accessibility Bridge] VITE_API_BASE_URL was not set at build time; using deployed Render backend origin.'
      );
    }
    return RENDER_BACKEND_URL;
  }

  return 'http://localhost:5000';
}

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        storage: typeof window !== 'undefined' ? window.localStorage : undefined,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null;
