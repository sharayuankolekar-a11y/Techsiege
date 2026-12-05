import { AlertCircle, HeartPulse, Loader2 } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
// Make sure this path points to your actual Supabase client file (e.g., '../lib/supabase' or '../supabaseClient')
import { supabase } from '../lib/supabase'; 

function GoogleGIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M21.35 11.1H12.18V13.83H18.69C18.36 17.64 15.19 19.27 12.19 19.27C8.36 19.27 5 16.25 5 12C5 7.9 8.2 4.73 12.2 4.73C15.29 4.73 17.1 6.7 17.1 6.7L19 4.72C19 4.72 16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12C2.03 17.05 6.16 22 12.25 22C17.6 22 21.5 18.33 21.5 12.91C21.5 11.76 21.35 11.1 21.35 11.1Z" />
    </svg>
  );
}

export function LoginPage() {
  const {
    user,
    loading,
    authError,
    isStaffReauthError,
    isAuthenticated,
    isSupabaseConfigured,
    clearAuthError,
  } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const isStaffReauthParam = searchParams.get('reauth') === 'staff';
  const hasOAuthCallback = Boolean(searchParams.get('code'));

  if (isAuthenticated && user) {
    const requestedFrom =
      typeof location.state?.from === 'string' &&
      location.state.from.startsWith('/') &&
      location.state.from !== '/login'
        ? location.state.from
        : null;
    const defaultPath = user.role === 'staff' ? '/staff/dashboard' : '/';
    const targetPath =
      user.role === 'staff' && requestedFrom?.startsWith('/patient')
        ? '/staff/dashboard'
        : requestedFrom || defaultPath;
    return <Navigate to={targetPath} replace />;
  }

  const handleReturnNormalLogin = () => {
    clearAuthError();
    if (isStaffReauthParam) {
      navigate('/login', { replace: true });
    }
  };

  const handleGoogleSignIn = async () => {
    clearAuthError();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/login`,
      },
    });

    if (error) {
      console.error('OAuth Error:', error.message);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#142B4A] px-4 py-10 text-[#FFFFFF]">
      <main className="flex w-full max-w-[520px] flex-col items-center">
        {/* Branding Header */}
        <div className="mb-7 text-center">
          <div className="flex justify-center">
            <HeartPulse
              className="h-10 w-10 text-[#159A96]"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl">
            Accessibility Bridge
          </h1>
          <p className="mt-2 text-sm text-[#C6D4E3] sm:text-base">
            Accessible healthcare communication for everyone.
          </p>
        </div>

        {/* Minimal White Login Card */}
        <section
          aria-labelledby="login-welcome-heading"
          className="w-full rounded-2xl bg-[#FFFFFF] p-7 text-center text-[#172B3A] shadow-lg sm:p-9"
        >
          <h2
            id="login-welcome-heading"
            className="text-xl font-bold tracking-tight text-[#172B3A] sm:text-2xl"
          >
            Welcome
          </h2>
          <p className="mt-2 text-sm text-[#637381]">
            Sign in to continue to Accessibility Bridge.
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-5 space-y-2 rounded-lg border border-[#E8B8B4] bg-[#FDF0EF] p-3.5 text-left text-xs text-[#9E2A22]"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{authError}</p>
                </div>
                <button
                  type="button"
                  onClick={handleReturnNormalLogin}
                  className="shrink-0 font-semibold underline"
                >
                  Dismiss
                </button>
              </div>
              {(isStaffReauthError || isStaffReauthParam) && (
                <button
                  type="button"
                  onClick={handleReturnNormalLogin}
                  className="font-semibold text-[#245B85] underline"
                >
                  Return to normal Google login
                </button>
              )}
            </div>
          )}

          {!isSupabaseConfigured && (
            <div
              role="note"
              className="mt-5 rounded-lg border border-[#E6CFA0] bg-[#FEF6E6] p-3.5 text-left text-xs leading-relaxed text-[#8A5300]"
            >
              <p className="font-semibold">Supabase client environment is not configured yet.</p>
              <p className="mt-1">
                Add <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono">VITE_SUPABASE_PUBLISHABLE_KEY</code> to{' '}
                <code className="font-mono">frontend/.env</code>.
              </p>
            </div>
          )}

          <div className="mt-6">
            <button
              type="button"
              disabled={loading || !isSupabaseConfigured}
              onClick={handleGoogleSignIn}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#142B4A] px-5 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1B365D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#159A96] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>
                    {hasOAuthCallback
                      ? 'Completing Google sign-in...'
                      : 'Verifying session...'}
                  </span>
                </>
              ) : (
                <>
                  <GoogleGIcon />
                  <span>Continue with Google</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-5 text-xs text-[#637381]">
            Secure access for authorised patients and staff.
          </p>
        </section>
      </main>
    </div>
  );
}
