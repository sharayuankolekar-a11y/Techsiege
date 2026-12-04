import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  ArrowLeftRight,
  Globe,
  Home,
  Menu,
  SlidersHorizontal,
  UserCheck,
  X,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { useCommunication } from '../context/CommunicationContext';
import { LANGUAGE_OPTIONS } from '../data/communicationOptions';

export function Navbar({ variant = 'landing' }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage, highContrast } = useAccessibility();
  const { stats } = useCommunication();
  const location = useLocation();

  const headerBg = highContrast
    ? 'bg-white border-b-2 border-slate-950 text-black'
    : 'bg-white/95 backdrop-blur border-b border-slate-200 text-slate-900';

  const brandLogo = (
    <Link
      to="/"
      className="flex items-center gap-3 rounded-xl px-1.5 py-1 text-left transition-colors hover:opacity-90"
      aria-label="Accessibility Bridge Home"
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F294A] text-white shadow-sm"
        aria-hidden="true"
      >
        <Activity className="h-5 w-5 text-sky-300" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-base font-bold tracking-tight text-[#0F294A]">
          Accessibility Bridge
        </span>
        <span className="hidden text-xs font-medium text-slate-500 sm:inline">
          Communication Without Barriers
        </span>
      </span>
    </Link>
  );

  if (variant === 'patient') {
    return (
      <header className={`sticky top-0 z-30 ${headerBg}`}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {brandLogo}
            <span className="hidden items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0D7A73] md:inline-flex">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Current mode: Patient / Visitor
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-1.5">
              <Globe className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
              <label htmlFor="patient-language-select" className="sr-only">
                Select language preference
              </label>
              <select
                id="patient-language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-800 focus:outline-none"
              >
                {LANGUAGE_OPTIONS.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <Link
              to="/accessibility"
              state={{ from: location.pathname }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
              aria-label="Accessibility Settings"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
              <span className="hidden sm:inline">Accessibility</span>
            </Link>

            <Link
              to="/staff"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-semibold text-[#0F294A] transition-colors hover:bg-sky-100"
            >
              <ArrowLeftRight className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span className="hidden md:inline">Staff View</span>
              {stats.pending > 0 && (
                <span className="rounded-full bg-[#0F294A] px-2 py-0.5 text-xs font-bold text-white">
                  {stats.pending}
                </span>
              )}
            </Link>

            <Link
              to="/"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0F294A] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#173a66]"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Home</span>
            </Link>
          </div>
        </div>
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-1.5 text-xs font-medium text-slate-600 md:hidden">
          Current mode: <span className="font-semibold text-[#0D7A73]">Patient / Visitor</span>
        </div>
      </header>
    );
  }

  if (variant === 'staff') {
    return (
      <header className={`sticky top-0 z-30 ${headerBg}`}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {brandLogo}
            <div className="hidden h-6 w-px bg-slate-200 md:block" aria-hidden="true" />
            <div className="hidden items-center gap-2 md:flex">
              <span className="text-sm font-bold text-slate-900">Staff Dashboard</span>
              <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-0.5 text-xs font-semibold text-[#0F294A]">
                Current mode: Hospital Staff
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              to="/accessibility"
              state={{ from: location.pathname }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
              <span>Accessibility Settings</span>
            </Link>

            <Link
              to="/patient"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0D7A73] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0b655f]"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              <span>Switch to Patient View</span>
            </Link>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-1.5 text-xs font-medium text-slate-600 md:hidden">
          <span className="font-semibold text-slate-800">Staff Dashboard</span>
          <span className="font-semibold text-[#0F294A]">Hospital Staff</span>
        </div>
      </header>
    );
  }

  return (
    <header className={`sticky top-0 z-30 ${headerBg}`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        {brandLogo}

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary Navigation">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive ? 'text-[#0F294A]' : 'text-slate-600 hover:text-[#0F294A]'
              }`
            }
          >
            Home
          </NavLink>
          <a
            href="/#how-it-works"
            className="text-sm font-semibold text-slate-600 transition-colors hover:text-[#0F294A]"
          >
            How It Works
          </a>
          <NavLink
            to="/accessibility"
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive ? 'text-[#0F294A]' : 'text-slate-600 hover:text-[#0F294A]'
              }`
            }
          >
            Accessibility
          </NavLink>
          <Link
            to="/staff"
            className="text-sm font-semibold text-slate-600 transition-colors hover:text-[#0F294A]"
          >
            Staff Dashboard
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/patient"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#173a66]"
          >
            Get Started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-800 md:hidden"
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-base font-semibold text-slate-800 hover:bg-slate-100"
            >
              Home
            </Link>
            <a
              href="/#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-base font-semibold text-slate-800 hover:bg-slate-100"
            >
              How It Works
            </a>
            <Link
              to="/accessibility"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-base font-semibold text-slate-800 hover:bg-slate-100"
            >
              Accessibility
            </Link>
            <Link
              to="/staff"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-base font-semibold text-slate-800 hover:bg-slate-100"
            >
              Staff Dashboard
            </Link>
            <Link
              to="/patient"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#0F294A] px-4 py-2.5 text-base font-semibold text-white"
            >
              Get Started
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
