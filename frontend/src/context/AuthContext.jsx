import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

const REAUTH_SCOPE_KEY = 'ab_reauth_scope';

const AuthContext = createContext(null);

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

async function verifySessionWithBackend(accessToken, requiredRole = null) {
  const query = requiredRole === 'staff' ? '?requiredRole=staff' : '';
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
    const err = new Error(
      `Unable to reach authentication backend at ${API_BASE_URL}. Please ensure the backend server is running.`
    );
    err.isNetworkError = true;
    throw err;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`Unexpected response from authentication server (HTTP ${response.status}).`);
  }

  if (!response.ok || payload?.success === false) {
    const err = new Error(
      payload?.error?.message || `Authentication verification failed (HTTP ${response.status}).`
    );
    err.code = payload?.error?.code || 'AUTH_FAILED';
    err.status = response.status;
    throw err;
  }

  return payload.data.user;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const userRef = useRef(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [authError, setAuthError] = useState('');
  const [isStaffReauthError, setIsStaffReauthError] = useState(false);

  const syncVerifiedSession = useCallback(async (nextSession) => {
    if (!nextSession?.access_token) {
      userRef.current = null;
      setSession(null);
      setUser(null);
      setLoading(false);
      return null;
    }

    const requiredRole = isStaffReauthActive() ? 'staff' : null;
    if (!userRef.current) {
      setLoading(true);
    }
    try {
      const verifiedUser = await verifySessionWithBackend(
        nextSession.access_token,
        requiredRole
      );
      clearStaffReauthScope();
      userRef.current = verifiedUser;
      setSession(nextSession);
      setUser(verifiedUser);
      setAuthError('');
      setIsStaffReauthError(false);
      return verifiedUser;
    } catch (err) {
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
        setSession(null);
        setUser(null);
      }
      setIsStaffReauthError(requiredRole === 'staff');
      setAuthError(err.message || 'Authentication could not be verified.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let mounted = true;

    const initialize = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!mounted) return;
        if (error) {
          setAuthError(error.message);
          setLoading(false);
          return;
        }
        await syncVerifiedSession(data?.session || null);
      } catch (err) {
        if (mounted) {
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
          userRef.current = null;
          setSession(null);
          setUser(null);
          setLoading(false);
          return;
        }
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          await syncVerifiedSession(nextSession);
        }
      }
    );

    return () => {
      mounted = false;
      subscriptionWrapper?.subscription?.unsubscribe();
    };
  }, [syncVerifiedSession]);

  const signInWithGoogle = useCallback(async () => {
    clearStaffReauthScope();
    setAuthError('');
    setIsStaffReauthError(false);

    if (!isSupabaseConfigured || !supabase) {
      setAuthError(
        'Supabase authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in frontend/.env.'
      );
      return;
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/login`,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });

    if (error) {
      setAuthError(error.message || 'Google sign-in could not be initiated.');
    }
  }, []);

  const startStaffReauthWithGoogle = useCallback(async () => {
    setAuthError('');
    setIsStaffReauthError(false);

    if (!isSupabaseConfigured || !supabase) {
      setAuthError(
        'Supabase authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in frontend/.env.'
      );
      return;
    }

    try {
      window.sessionStorage.setItem(REAUTH_SCOPE_KEY, 'staff');
    } catch {
      // Redirect query param preserves staff re-auth intent if sessionStorage is restricted
    }

    try {
      await supabase.auth.signOut();
    } catch {
      // Ensure local session clears cleanly before starting fresh Staff OAuth
    } finally {
      setSession(null);
      setUser(null);
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/login?reauth=staff`,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });

    if (error) {
      clearStaffReauthScope();
      setAuthError(error.message || 'Google Staff authentication could not be initiated.');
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
