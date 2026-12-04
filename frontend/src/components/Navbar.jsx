import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  ArrowLeftRight,
  BookOpen,
  ChevronDown,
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
import { PLATFORM_CATEGORIES } from '../utils/platformCategories';
import { CategoryIcon } from './CategoryIcon';

export function Navbar({ variant = 'landing' }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sectionsOpen, setSectionsOpen] = useState(false);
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
          Healthcare &amp; Accessibility Platform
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
              to="/knowledge-hub"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-[#0D7A73] transition-colors hover:bg-teal-100"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Knowledge Hub</span>
            </Link>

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
              to="/knowledge-hub"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-sm font-semibold text-[#0D7A73] transition-colors hover:bg-teal-100"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Knowledge Hub</span>
            </Link>

            <Link
              to="/accessibility"
              state={{ from: location.pathname }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#0F294A]" aria-hidden="true" />
              <span className="hidden sm:inline">Accessibility Settings</span>
            </Link>

            <Link
              to="/patient"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0D7A73] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0b655f]"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              <span>Patient View</span>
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

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary Navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive ? 'text-[#0F294A]' : 'text-slate-600 hover:text-[#0F294A]'
              }`
            }
          >
            Home
          </NavLink>

          <div className="relative">
            <button
              type="button"
              onClick={() => setSectionsOpen((prev) => !prev)}
              aria-expanded={sectionsOpen}
              aria-haspopup="true"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0F294A]"
            >
              <span>8 Support Sections</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${sectionsOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {sectionsOpen && (
              <div
                className="ab-card absolute left-0 top-full mt-2 w-[540px] rounded-2xl p-3 shadow-xl"
                role="menu"
                aria-label="User Support Sections"
              >
                <div className="grid grid-cols-2 gap-1.5">
                  {PLATFORM_CATEGORIES.map((category) => (
                    <Link
                      key={category.id}
                      to={category.route}
                      role="menuitem"
                      onClick={() => setSectionsOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-100"
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${category.accentBg} ${category.accentText}`}
                      >
                        <CategoryIcon name={category.iconName} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-slate-900">
                          {category.title}
                        </span>
                        <span className="block truncate text-[11px] text-slate-500">
                          {category.group}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <NavLink
            to="/knowledge-hub"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${
                isActive ? 'text-[#0D7A73]' : 'text-slate-600 hover:text-[#0D7A73]'
              }`
            }
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Knowledge Hub</span>
          </NavLink>

          <NavLink
            to="/patient"
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive ? 'text-[#0F294A]' : 'text-slate-600 hover:text-[#0F294A]'
              }`
            }
          >
            Patient Bridge
          </NavLink>

          <NavLink
            to="/staff"
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive ? 'text-[#0F294A]' : 'text-slate-600 hover:text-[#0F294A]'
              }`
            }
          >
            Staff Dashboard
          </NavLink>

          <NavLink
            to="/accessibility"
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive ? 'text-[#0D7A73]' : 'text-slate-600 hover:text-[#0D7A73]'
              }`
            }
          >
            Accessibility
          </NavLink>
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            to="/accessibility"
            state={{ from: location.pathname }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#0D7A73]" aria-hidden="true" />
            <span>Display Settings</span>
          </Link>
          <Link
            to="/patient"
            className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#173a66]"
          >
            Communication Bridge
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-800 lg:hidden"
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <nav className="space-y-4" aria-label="Mobile Navigation">
            <div className="flex flex-col gap-1.5">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-base font-semibold text-slate-900 hover:bg-slate-100"
              >
                Home
              </Link>
              <Link
                to="/knowledge-hub"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-base font-semibold text-[#0D7A73] hover:bg-teal-50"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Knowledge Hub</span>
              </Link>
              <Link
                to="/patient"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-base font-semibold text-slate-900 hover:bg-slate-100"
              >
                Patient / Visitor Bridge
              </Link>
              <Link
                to="/staff"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-base font-semibold text-slate-900 hover:bg-slate-100"
              >
                Staff Dashboard
              </Link>
              <Link
                to="/accessibility"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-base font-semibold text-[#0D7A73] hover:bg-teal-50"
              >
                Accessibility Settings
              </Link>
            </div>

            <div className="border-t border-slate-200 pt-3">
              <p className="px-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                User Support Sections
              </p>
              <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {PLATFORM_CATEGORIES.map((category) => (
                  <Link
                    key={category.id}
                    to={category.route}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${category.accentBg} ${category.accentText}`}
                    >
                      <CategoryIcon name={category.iconName} className="h-4 w-4" />
                    </span>
                    <span>{category.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
