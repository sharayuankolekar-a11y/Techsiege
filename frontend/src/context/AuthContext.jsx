import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  getOAuthRedirectUrl,
  isSupabaseConfigured,
  resolveApiBaseUrl,
  supabase,
} from '../lib/supabaseClient';

const API_BASE_URL = resolveApiBaseUrl();

const REAUTH_SCOPE_KEY = 'ab_reauth_scope';
const TRANSIENT_RETRY_DELAYS_MS = [1200, 2500];

const AuthContext = createContext(null);

function extractOAuthCallbackInfo() {
  if (typeof window === 'undefined') {
    return {
      hasCallbackParams: false,
      hasCode: false,
      hasState: false,
      hasCallbackError: false,
      callbackError: '',
      errorCode: '',
    };
  }

  const url = new URL(window.location.href);
  const queryParams = url.searchParams;
  const hashString = url.hash.startsWith('#') ? url.hash.slice(1) : url.hash;
  const hashParams = new URLSearchParams(hashString);

  const errorCode = queryParams.get('error_code') || hashParams.get('error_code') || '';
  const errorName = queryParams.get('error') || hashParams.get('error') || '';
  const errorDesc =
    queryParams.get('error_description') || hashParams.get('error_description') || '';

  const hasCode = Boolean(queryParams.get('code'));
  const hasState = Boolean(queryParams.get('state'));
  const hasCallbackError = Boolean(errorName || errorDesc || errorCode);

  let callbackError = '';
  if (hasCallbackError) {
    if (/oauth state parameter missing/i.test(errorDesc)) {
      callbackError =
        'OAuth state parameter missing. Please start a fresh sign-in using Continue with Google (avoid using the browser Back button on a callback URL). If this persists on Render, verify Google Cloud Console Authorized redirect URI is set to https://<supabase-project-ref>.supabase.co/auth/v1/callback and Supabase Redirect URLs include this /login URL.';
    } else {
      callbackError =
        errorDesc ||
        `Google sign-in could not be completed (${errorCode || errorName}). Please try again.`;
    }
  }

  return {
    hasCallbackParams: hasCode || hasCallbackError,
    hasCode,
    hasState,
    hasCallbackError,
    callbackError,
    errorCode: errorCode || errorName,
  };
}

function clearOAuthErrorParamsFromUrl() {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    let changed = false;
    for (const key of ['error', 'error_code', 'error_description']) {
      if (url.searchParams.has(key)) {
        url.searchParams.delete(key);
        changed = true;
      }
    }
    const hashString = url.hash.startsWith('#') ? url.hash.slice(1) : url.hash;
    if (hashString) {
      const hashParams = new URLSearchParams(hashString);
      if (
        hashParams.has('error') ||
        hashParams.has('error_code') ||
        hashParams.has('error_description')
      ) {
        url.hash = '';
        changed = true;
      }
    }
    if (changed) {
      window.history.replaceState(window.history.state, '', url.toString());
    }
  } catch {
    // Ignore URL cleanup errors
  }
}

function isStaffReauthActive() {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reauth') === 'staff') {
      return true;
    }
    return window.sessionStorage.getItem(REAUTH_SCOPE_KEY) === 'staff';
  } catch {
    return false;
  }
}

function clearStaffReauthScope() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(REAUTH_SCOPE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

function delayMs(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function verifySessionWithBackend(accessToken, requiredRole = null) {
  const query = requiredRole === 'staff' ? '?requiredRole=staff' : '';
  const maxAttempts = 1 + TRANSIENT_RETRY_DELAYS_MS.length;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    let response;
    try {
      response = await fetch(`${API_BASE_URL}/api/auth/me${query}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      });
    } catch {
      if (attempt < TRANSIENT_RETRY_DELAYS_MS.length) {
        console.warn(
          `[Auth] Backend unreachable during session check (attempt ${attempt + 1}/${maxAttempts}); retrying...`
        );
        await delayMs(TRANSIENT_RETRY_DELAYS_MS[attempt]);
        continue;
      }
      const err = new Error(
        `Unable to reach authentication backend at ${API_BASE_URL}. Please wait a moment for the server to wake up and try again.`
      );
      err.isNetworkError = true;
      throw err;
    }

    if (
      (response.status === 502 || response.status === 504) &&
      attempt < TRANSIENT_RETRY_DELAYS_MS.length
    ) {
      console.warn(
        `[Auth] Gateway error HTTP ${response.status} from backend (attempt ${attempt + 1}/${maxAttempts}); retrying...`
      );
      await delayMs(TRANSIENT_RETRY_DELAYS_MS[attempt]);
      continue;
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      throw new Error(
        `Unexpected response from authentication server (HTTP ${response.status}).`
      );
    }

    if (!response.ok || payload?.success === false) {
      const err = new Error(
        payload?.error?.message ||
          `Authentication verification failed (HTTP ${response.status}).`
      );
      err.code = payload?.error?.code || 'AUTH_FAILED';
      err.status = response.status;
      throw err;
    }

    return payload.data.user;
  }

  throw new Error('Unable to verify authentication session with backend.');
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const userRef = useRef(null);
  const sessionRef = useRef(null);
  const verificationSeqRef = useRef(0);
  const inFlightVerifyRef = useRef({ key: '', promise: null });
  const oauthInFlightRef = useRef(false);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [authError, setAuthError] = useState('');
  const [isStaffReauthError, setIsStaffReauthError] = useState(false);

  const syncVerifiedSession = useCallback(async (nextSession) => {
    const seq = ++verificationSeqRef.current;

    if (!nextSession?.access_token) {
      userRef.current = null;
      sessionRef.current = null;
      inFlightVerifyRef.current = { key: '', promise: null };
      setSession(null);
      setUser(null);
      setLoading(false);
      return null;
    }

    const requiredRole = isStaffReauthActive() ? 'staff' : null;
    const dedupeKey = `${nextSession.access_token}:${requiredRole || 'any'}`;

    if (
      userRef.current &&
      sessionRef.current?.access_token === nextSession.access_token &&
      (!requiredRole || userRef.current.role === requiredRole)
    ) {
      if (seq === verificationSeqRef.current) {
        setSession(nextSession);
        setLoading(false);
      }
      return userRef.current;
    }

    if (!userRef.current) {
      setLoading(true);
    }

    try {
      let verifyPromise;
      if (inFlightVerifyRef.current.key === dedupeKey && inFlightVerifyRef.current.promise) {
        verifyPromise = inFlightVerifyRef.current.promise;
      } else {
        verifyPromise = verifySessionWithBackend(nextSession.access_token, requiredRole);
        inFlightVerifyRef.current = { key: dedupeKey, promise: verifyPromise };
      }

      const verifiedUser = await verifyPromise;
      if (inFlightVerifyRef.current.key === dedupeKey) {
        inFlightVerifyRef.current = { key: '', promise: null };
      }
      if (seq !== verificationSeqRef.current) {
        return verifiedUser;
      }

      clearStaffReauthScope();
      userRef.current = verifiedUser;
      sessionRef.current = nextSession;
      setSession(nextSession);
      setUser(verifiedUser);
      setAuthError('');
      setIsStaffReauthError(false);
      console.info(`[Auth] Session verified cleanly for role=${verifiedUser.role}.`);
      return verifiedUser;
    } catch (err) {
      if (inFlightVerifyRef.current.key === dedupeKey) {
        inFlightVerifyRef.current = { key: '', promise: null };
      }
      if (seq !== verificationSeqRef.current) {
        return null;
      }

      console.error(
        `[Auth] Backend verification failed (status=${err?.status || 'network'}, code=${err?.code || 'UNKNOWN'}, api=${API_BASE_URL}).`
      );

      if (err?.status === 401 || err?.status === 403) {
        clearStaffReauthScope();
        if (supabase) {
          try {
            await supabase.auth.signOut();
          } catch {
            // Ignore signOut cleanup errors
          }
        }
        userRef.current = null;
        sessionRef.current = null;
        setSession(null);
        setUser(null);
      }
      setIsStaffReauthError(requiredRole === 'staff');
      setAuthError(err.message || 'Authentication could not be verified.');
      return null;
    } finally {
      if (seq === verificationSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let mounted = true;
    const callbackInfo = extractOAuthCallbackInfo();

    if (callbackInfo.hasCallbackError) {
      console.error(
        `[Auth] OAuth callback returned error (code=${callbackInfo.errorCode || 'unknown'}): ${callbackInfo.callbackError}`
      );
      setAuthError(callbackInfo.callbackError);
      clearOAuthErrorParamsFromUrl();
      setLoading(false);
      return undefined;
    }

    if (callbackInfo.hasCallbackParams) {
      console.info(
        `[Auth] Processing PKCE OAuth callback (hasCode=${callbackInfo.hasCode}, hasState=${callbackInfo.hasState}).`
      );
    }

    let initializedSessionHandled = false;

    const initialize = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!mounted) return;
        if (error) {
          console.error('[Auth] Supabase getSession failed during initialization.');
          setAuthError(error.message || 'Failed to read authentication session.');
          setLoading(false);
          return;
        }

        if (!data?.session && callbackInfo.hasCode) {
          console.error(
            '[Auth] PKCE callback code was present in URL but Supabase session could not be established. Verify Supabase URL Configuration (Site URL / Redirect URLs) and Google OAuth redirect URI.'
          );
          try {
            const cleanUrl = new URL(window.location.href);
            cleanUrl.searchParams.delete('code');
            cleanUrl.searchParams.delete('sb_flow_id');
            window.history.replaceState(window.history.state, '', cleanUrl.toString());
          } catch {
            // Ignore URL cleanup errors
          }
          setAuthError(
            'Google sign-in callback could not be completed. Please click Continue with Google to start a fresh login.'
          );
          setLoading(false);
          return;
        }

        initializedSessionHandled = true;
        await syncVerifiedSession(data?.session || null);
      } catch (err) {
        if (mounted) {
          console.error('[Auth] Unexpected error restoring session.');
          setAuthError(err?.message || 'Failed to restore authentication session.');
          setLoading(false);
        }
      }
    };

    initialize();

    const { data: subscriptionWrapper } = supabase.auth.onAuthStateChange(
      async (event, nextSession) => {
        if (!mounted) return;
        if (event === 'SIGNED_OUT') {
          verificationSeqRef.current += 1;
          inFlightVerifyRef.current = { key: '', promise: null };
          userRef.current = null;
          sessionRef.current = null;
          setSession(null);
          setUser(null);
          setLoading(false);
          return;
        }
        if (
          event === 'INITIAL_SESSION' &&
          !initializedSessionHandled &&
          !nextSession?.access_token
        ) {
          return;
        }
        if (
          event === 'INITIAL_SESSION' ||
          event === 'SIGNED_IN' ||
          event === 'TOKEN_REFRESHED' ||
          event === 'USER_UPDATED'
        ) {
          if (nextSession?.access_token) {
            await syncVerifiedSession(nextSession);
          }
        }
      }
    );

    return () => {
      mounted = false;
      subscriptionWrapper?.subscription?.unsubscribe();
    };
  }, [syncVerifiedSession]);

  const signInWithGoogle = useCallback(async () => {
    if (oauthInFlightRef.current) {
      return;
    }

    clearStaffReauthScope();
    setAuthError('');
    setIsStaffReauthError(false);

    if (!isSupabaseConfigured || !supabase) {
      setAuthError(
        'Supabase authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in frontend/.env.'
      );
      return;
    }

    oauthInFlightRef.current = true;
    const redirectTo = getOAuthRedirectUrl();
    console.info(`[Auth] Initiating Google OAuth PKCE sign-in (redirectTo=${redirectTo}).`);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });

      if (error) {
        oauthInFlightRef.current = false;
        console.error('[Auth] Failed to initiate Google OAuth sign-in.');
        setAuthError(error.message || 'Google sign-in could not be initiated.');
      }
    } catch (err) {
      oauthInFlightRef.current = false;
      console.error('[Auth] Unexpected error initiating Google OAuth sign-in.');
      setAuthError(err?.message || 'Google sign-in could not be initiated.');
    }
  }, []);

  const startStaffReauthWithGoogle = useCallback(async () => {
    if (oauthInFlightRef.current) {
      return;
    }

    setAuthError('');
    setIsStaffReauthError(false);

    if (!isSupabaseConfigured || !supabase) {
      setAuthError(
        'Supabase authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in frontend/.env.'
      );
      return;
    }

    oauthInFlightRef.current = true;
    try {
      window.sessionStorage.setItem(REAUTH_SCOPE_KEY, 'staff');
    } catch {
      // sessionStorage preserves staff re-auth intent across OAuth redirect
    }

    try {
      await supabase.auth.signOut({ scope: 'local' });
    } catch {
      // Ensure local session clears cleanly before starting fresh Staff OAuth
    } finally {
      userRef.current = null;
      sessionRef.current = null;
      setSession(null);
      setUser(null);
    }

    const redirectTo = getOAuthRedirectUrl();
    console.info(`[Auth] Initiating Staff Google OAuth PKCE sign-in (redirectTo=${redirectTo}).`);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });

      if (error) {
        oauthInFlightRef.current = false;
        clearStaffReauthScope();
        console.error('[Auth] Failed to initiate Staff Google OAuth sign-in.');
        setAuthError(error.message || 'Google Staff authentication could not be initiated.');
      }
    } catch (err) {
      oauthInFlightRef.current = false;
      clearStaffReauthScope();
      console.error('[Auth] Unexpected error initiating Staff Google OAuth sign-in.');
      setAuthError(err?.message || 'Google Staff authentication could not be initiated.');
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError('');
    setIsStaffReauthError(false);
    clearStaffReauthScope();
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch {
      // Guarantee local state clears even if remote revoke fails
    } finally {
      oauthInFlightRef.current = false;
      userRef.current = null;
      sessionRef.current = null;
      setSession(null);
      setUser(null);
    }
  }, []);

  const clearAuthError = useCallback(() => {
    clearStaffReauthScope();
    setAuthError('');
    setIsStaffReauthError(false);
  }, []);

  const value = useMemo(
    () => ({
      session,
      user,
      role: user?.role || null,
      accessToken: session?.access_token || '',
      loading,
      authError,
      isStaffReauthError,
      isAuthenticated: Boolean(session?.access_token && user),
      isSupabaseConfigured,
      signInWithGoogle,
      startStaffReauthWithGoogle,
      signOut,
      clearAuthError,
    }),
    [
      session,
      user,
      loading,
      authError,
      isStaffReauthError,
      signInWithGoogle,
      startStaffReauthWithGoogle,
      signOut,
      clearAuthError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
