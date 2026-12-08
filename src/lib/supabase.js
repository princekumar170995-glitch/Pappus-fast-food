import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    isValidHttpUrl(supabaseUrl) &&
    !supabaseUrl.includes('your-project') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
);

/**
 * Returns the exact password recovery redirect URL.
 * Uses http://localhost:5174/ for local Vite development instead of Supabase's legacy :3000 default.
 */
export function getPasswordRecoveryRedirectUrl() {
  const configuredRedirect = import.meta.env.VITE_AUTH_REDIRECT_URL?.trim();
  if (configuredRedirect && isValidHttpUrl(configuredRedirect)) {
    return configuredRedirect;
  }

  if (typeof window !== 'undefined') {
    if (
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1'
    ) {
      return 'http://localhost:5174/';
    }
    return `${window.location.origin}${window.location.pathname}`;
  }

  return 'http://localhost:5174/';
}

/**
 * Captures whether the current page load contains a Supabase auth/recovery callback
 * before HashRouter modifies window.location.hash.
 */
export function inspectAuthCallbackInUrl() {
  if (typeof window === 'undefined') {
    return { isRecovery: false, hasAuthCode: false, errorDescription: '' };
  }

  const hash = window.location.hash || '';
  const searchParams = new URLSearchParams(window.location.search || '');
  const rawHashQuery = hash.includes('#') ? hash.replace(/^#/, '') : '';
  const hashParams = new URLSearchParams(rawHashQuery.includes('=') ? rawHashQuery : '');

  const type = hashParams.get('type') || searchParams.get('type') || '';
  const errorDescription =
    hashParams.get('error_description') ||
    searchParams.get('error_description') ||
    hashParams.get('error') ||
    searchParams.get('error') ||
    '';

  const hasAccessToken = Boolean(hashParams.get('access_token'));
  const hasAuthCode = Boolean(searchParams.get('code'));
  const isRecovery =
    type === 'recovery' ||
    searchParams.get('recovery') === '1' ||
    Boolean(errorDescription);

  return {
    isRecovery,
    hasAuthCode,
    hasAccessToken,
    errorDescription,
  };
}

let client = null;
if (isSupabaseConfigured) {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    client = null;
  }
}

export const supabase = client;
