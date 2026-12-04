import { AlertCircle, ArrowLeft, HeartPulse, Loader2 } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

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

export function StaffAccessPage() {
  const {
    user,
    role,
    loading,
    authError,
    isAuthenticated,
    isSupabaseConfigured,
    startStaffReauthWithGoogle,
    clearAuthError,
  } = useAuth();

  if (isAuthenticated && user && role === 'staff') {
    return <Navigate to="/staff/dashboard" replace />;
  }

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

        {/* Staff Re-Authentication Card */}
        <section
          aria-labelledby="staff-reauth-heading"
          className="w-full rounded-2xl bg-[#FFFFFF] p-7 text-center text-[#172B3A] shadow-lg sm:p-9"
        >
          <h2
            id="staff-reauth-heading"
            className="text-xl font-bold tracking-tight text-[#172B3A] sm:text-2xl"
          >
            Staff Dashboard Access
          </h2>
          <p className="mt-2 text-sm text-[#637381]">
            Staff access requires an authorised Staff Google account.
          </p>

          {isAuthenticated && role === 'patient' && (
            <p className="mt-3 rounded-lg border border-[#E1E8ED] bg-[#F3F6F8] px-3.5 py-2 text-xs text-[#516170]">
              Continuing will sign out your current Patient session so you can select an authorised Staff Google account.
            </p>
          )}

          {authError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#E8B8B4] bg-[#FDF0EF] p-3.5 text-left text-xs text-[#9E2A22]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{authError}</p>
              </div>
              <button
                type="button"
                onClick={clearAuthError}
                className="shrink-0 font-semibold underline"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="mt-6">
            <button
              type="button"
              disabled={loading || !isSupabaseConfigured}
              onClick={startStaffReauthWithGoogle}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#142B4A] px-5 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1B365D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#159A96] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Verifying session...</span>
                </>
              ) : (
                <>
                  <GoogleGIcon />
                  <span>Continue with Google</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs">
            {isAuthenticated && role === 'patient' ? (
              <Link
                to="/patient/dashboard"
                className="inline-flex items-center gap-1.5 font-semibold text-[#245B85] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Patient Dashboard</span>
              </Link>
            ) : (
              <Link
                to="/login"
                onClick={clearAuthError}
                className="inline-flex items-center gap-1.5 font-semibold text-[#245B85] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Return to normal Google login</span>
              </Link>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
