import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Hospital, UserRound } from 'lucide-react';
import { AccessibilityPanel } from '../components/AccessibilityPanel';
import { Navbar } from '../components/Navbar';

export function AccessibilitySettingsPage() {
  const location = useLocation();
  const returnPath = location.state?.from || '/patient';

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="landing" />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to={returnPath}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D7A73] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to previous view</span>
            </Link>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F294A] sm:text-3xl">
              Accessibility Settings
            </h1>
            <p className="mt-1 text-base text-slate-600">
              Personalize text size, visual contrast, motion, speech output, and language preferences. Settings remain active as you navigate.
            </p>
          </div>
        </div>

        <AccessibilityPanel />

        <div className="ab-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
          <p className="text-sm font-semibold text-slate-800">
            Ready to continue communicating with these settings?
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/patient"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173a66]"
            >
              <UserRound className="h-4 w-4" aria-hidden="true" />
              <span>Patient Dashboard</span>
            </Link>
            <Link
              to="/staff"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0D7A73] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b655f]"
            >
              <Hospital className="h-4 w-4" aria-hidden="true" />
              <span>Staff Dashboard</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
