import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  ChevronDown,
  Globe,
  LogIn,
  LogOut,
  Menu,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import { useCommunication } from '../context/CommunicationContext';
import { LANGUAGE_OPTIONS } from '../data/communicationOptions';
import { PLATFORM_CATEGORIES } from '../utils/platformCategories';
import { CategoryIcon } from './CategoryIcon';

export function Navbar({ variant = 'landing' }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sectionsOpen, setSectionsOpen] = useState(false);
  const sectionsMenuRef = useRef(null);
  const { language, setLanguage, highContrast } = useAccessibility();
  const { user, role, isAuthenticated, signOut } = useAuth();
  const { stats } = useCommunication();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!sectionsOpen) return undefined;

    const handlePointerDown = (event) => {
      if (sectionsMenuRef.current && !sectionsMenuRef.current.contains(event.target)) {
        setSectionsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSectionsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [sectionsOpen]);

  const headerBg = highContrast
    ? 'bg-[#0B1B30] border-b-2 border-[#4D6C92] text-[#FFFFFF]'
    : 'bg-[#142B4A] border-b border-[#284973] text-[#FFFFFF]';

  const staffDestination =
    role === 'patient' ? '/staff-access' : '/staff/dashboard';

  const handleSignOut = async () => {
    await signOut();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const brandLogo = (
    <Link
      to="/"
      className="flex shrink-0 items-center gap-2.5 rounded-md py-1 text-left transition-opacity hover:opacity-90"
      aria-label="Accessibility Bridge Home"
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#159A96] text-[#FFFFFF]"
        aria-hidden="true"
      >
        <Activity className="h-4 w-4" />
      </span>
      <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-[#FFFFFF] sm:text-base">
        Accessibility Bridge
      </span>
    </Link>
  );

  if (variant === 'patient') {
    return (
      <header className={`sticky top-0 z-30 ${headerBg}`}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {brandLogo}
            <span className="hidden border-l border-[#284973] pl-3 text-xs font-medium text-[#B8C7D9] md:inline">
              Patient / Visitor Workspace
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 rounded-md border border-[#2C4F7B] bg-[#1B365D] px-2.5 py-1.5">
              <Globe className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
              <label htmlFor="patient-language-select" className="sr-only">
                Select language preference
              </label>
              <select
                id="patient-language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-xs font-semibold text-[#FFFFFF] focus:outline-none sm:text-sm"
              >
                {LANGUAGE_OPTIONS.map((option) => (
                  <option
                    key={option.code}
                    value={option.code}
                    className="bg-[#FFFFFF] text-[#172B3A]"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <Link
              to="/knowledge-hub"
              className="rounded-md px-2.5 py-1.5 text-sm font-medium text-[#DDF3F0] transition-colors hover:bg-[#1B365D] hover:text-[#FFFFFF]"
            >
              Knowledge Hub
            </Link>

            <Link
              to="/accessibility"
              state={{ from: location.pathname }}
              className="rounded-md px-2.5 py-1.5 text-sm font-medium text-[#C6D4E3] transition-colors hover:bg-[#1B365D] hover:text-[#FFFFFF]"
              aria-label="Accessibility Settings"
            >
              <span className="hidden sm:inline">Display</span>
              <SlidersHorizontal className="h-4 w-4 sm:hidden" aria-hidden="true" />
            </Link>

            <Link
              to="/staff-access"
              className="inline-flex min-h-[38px] items-center rounded-md border border-[#2C4F7B] bg-[#1B365D] px-3 py-1.5 text-xs font-medium text-[#D6E1EC] transition-colors hover:bg-[#245B85] hover:text-[#FFFFFF] sm:text-sm"
            >
              Staff Dashboard
            </Link>

            {user?.email && (
              <span className="hidden rounded border border-[#2C4F7B] bg-[#1B365D] px-2.5 py-1 text-xs font-medium text-[#DDF3F0] lg:inline">
                {user.email}
              </span>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#2C4F7B] bg-[#1B365D] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#245B85] sm:text-sm"
            >
              <LogOut className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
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
            <span className="hidden border-l border-[#284973] pl-3 text-xs font-medium text-[#B8C7D9] md:inline">
              Staff Operations
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              to="/knowledge-hub"
              className="rounded-md px-2.5 py-1.5 text-sm font-medium text-[#DDF3F0] transition-colors hover:bg-[#1B365D] hover:text-[#FFFFFF]"
            >
              Knowledge Hub
            </Link>

            <Link
              to="/accessibility"
              state={{ from: location.pathname }}
              className="rounded-md px-2.5 py-1.5 text-sm font-medium text-[#C6D4E3] transition-colors hover:bg-[#1B365D] hover:text-[#FFFFFF]"
            >
              <span className="hidden sm:inline">Accessibility</span>
              <SlidersHorizontal className="h-4 w-4 sm:hidden" aria-hidden="true" />
            </Link>

            {stats.pending > 0 && (
              <span className="rounded bg-[#159A96] px-2 py-0.5 text-xs font-semibold text-[#FFFFFF]">
                {stats.pending} pending
              </span>
            )}

            {user?.email && (
              <span className="hidden rounded border border-[#2C4F7B] bg-[#1B365D] px-2.5 py-1 text-xs font-medium text-[#DDF3F0] lg:inline">
                {user.email}
              </span>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#2C4F7B] bg-[#1B365D] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#245B85] sm:text-sm"
            >
              <LogOut className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={`sticky top-0 z-30 ${headerBg}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {brandLogo}

        <nav className="hidden items-center gap-1.5 lg:flex" aria-label="Primary Navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#1B365D] font-semibold text-[#FFFFFF]'
                  : 'text-[#C6D4E3] hover:bg-[#1B365D]/70 hover:text-[#FFFFFF]'
              }`
            }
          >
            Home
          </NavLink>

          <div className="relative" ref={sectionsMenuRef}>
            <button
              type="button"
              onClick={() => setSectionsOpen((prev) => !prev)}
              aria-expanded={sectionsOpen}
              aria-haspopup="true"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium text-[#C6D4E3] transition-colors hover:bg-[#1B365D]/70 hover:text-[#FFFFFF]"
            >
              <span>Support Areas</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${sectionsOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {sectionsOpen && (
              <div
                className="ab-card absolute left-0 top-full mt-2 w-[560px] overflow-hidden rounded-xl text-[#172B3A] shadow-lg"
                role="menu"
                aria-label="User Support Sections"
              >
                <div className="flex items-center justify-between border-b border-[#E1E8ED] bg-[#F3F6F8] px-4 py-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#516170]">
                    Support Areas Directory
                  </p>
                  <Link
                    to="/#user-sections"
                    role="menuitem"
                    onClick={() => setSectionsOpen(false)}
                    className="text-xs font-semibold text-[#245B85] hover:underline"
                  >
                    View all &rarr;
                  </Link>
                </div>

                <div className="space-y-3 p-3">
                  <div>
                    <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#0D6E6B]">
                      Accessibility &amp; Communication
                    </p>
                    <div className="mt-1 grid grid-cols-2 gap-1">
                      {PLATFORM_CATEGORIES.filter(
                        (c) => c.sectionGroup === 'accessibility-communication'
                      ).map((category) => (
                        <Link
                          key={category.id}
                          to={category.route}
                          role="menuitem"
                          onClick={() => setSectionsOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#F3F6F8]"
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${category.accentBg} ${category.accentText}`}
                          >
                            <CategoryIcon name={category.iconName} className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-[#172B3A]">
                              {category.title}
                            </span>
                            <span className="block truncate text-[11px] text-[#637381]">
                              {category.group}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[#E1E8ED] pt-2.5">
                    <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#245B85]">
                      Health Information
                    </p>
                    <div className="mt-1 grid grid-cols-2 gap-1">
                      {PLATFORM_CATEGORIES.filter(
                        (c) => c.sectionGroup === 'health-information'
                      ).map((category) => (
                        <Link
                          key={category.id}
                          to={category.route}
                          role="menuitem"
                          onClick={() => setSectionsOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#F3F6F8]"
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${category.accentBg} ${category.accentText}`}
                          >
                            <CategoryIcon name={category.iconName} className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-[#172B3A]">
                              {category.title}
                            </span>
                            <span className="block truncate text-[11px] text-[#637381]">
                              {category.group}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <NavLink
            to="/knowledge-hub"
            className={({ isActive }) =>
              `whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#1B365D] font-semibold text-[#FFFFFF]'
                  : 'text-[#C6D4E3] hover:bg-[#1B365D]/70 hover:text-[#FFFFFF]'
              }`
            }
          >
            Knowledge Hub
          </NavLink>

          <NavLink
            to="/patient/dashboard"
            className={({ isActive }) =>
              `whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#1B365D] font-semibold text-[#FFFFFF]'
                  : 'text-[#C6D4E3] hover:bg-[#1B365D]/70 hover:text-[#FFFFFF]'
              }`
            }
          >
            Patient Bridge
          </NavLink>

          <NavLink
            to={staffDestination}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#1B365D] font-semibold text-[#FFFFFF]'
                  : 'text-[#C6D4E3] hover:bg-[#1B365D]/70 hover:text-[#FFFFFF]'
              }`
            }
          >
            Staff Dashboard
          </NavLink>

          <NavLink
            to="/accessibility"
            className={({ isActive }) =>
              `whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#1B365D] font-semibold text-[#FFFFFF]'
                  : 'text-[#C6D4E3] hover:bg-[#1B365D]/70 hover:text-[#FFFFFF]'
              }`
            }
          >
            Display Settings
          </NavLink>
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md border border-[#2C4F7B] bg-[#1B365D] px-3.5 py-1.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#245B85]"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="ab-btn-teal inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-4 py-1.5 text-sm font-semibold"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#2C4F7B] bg-[#1B365D] text-[#FFFFFF] lg:hidden"
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-[#284973] bg-[#142B4A] px-4 py-4 text-[#FFFFFF] lg:hidden">
          <nav className="space-y-4" aria-label="Mobile Navigation">
            <div className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-semibold text-[#FFFFFF] hover:bg-[#1B365D]"
              >
                Home
              </Link>
              <Link
                to="/knowledge-hub"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-semibold text-[#DDF3F0] hover:bg-[#1B365D]"
              >
                Knowledge Hub
              </Link>
              <Link
                to="/patient/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-semibold text-[#FFFFFF] hover:bg-[#1B365D]"
              >
                Patient Dashboard
              </Link>
              <Link
                to={staffDestination}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-semibold text-[#FFFFFF] hover:bg-[#1B365D]"
              >
                Staff Dashboard
              </Link>
              <Link
                to="/accessibility"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-semibold text-[#C6D4E3] hover:bg-[#1B365D]"
              >
                Accessibility Settings
              </Link>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mt-1 rounded-md border border-[#2C4F7B] bg-[#1B365D] px-3 py-2 text-left text-sm font-semibold text-[#DDF3F0] hover:bg-[#245B85]"
                >
                  Sign Out ({user?.email})
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-1 rounded-md bg-[#159A96] px-3 py-2 text-sm font-semibold text-[#FFFFFF]"
                >
                  Sign in with Google
                </Link>
              )}
            </div>

            <div className="space-y-3 border-t border-[#284973] pt-3">
              <div>
                <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#DDF3F0]">
                  Accessibility &amp; Communication
                </p>
                <div className="mt-1.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {PLATFORM_CATEGORIES.filter(
                    (c) => c.sectionGroup === 'accessibility-communication'
                  ).map((category) => (
                    <Link
                      key={category.id}
                      to={category.route}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-[#E1E8ED] hover:bg-[#1B365D]"
                    >
                      <CategoryIcon name={category.iconName} className="h-4 w-4 text-[#159A96]" />
                      <span>{category.title}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#C6D4E3]">
                  Health Information
                </p>
                <div className="mt-1.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {PLATFORM_CATEGORIES.filter(
                    (c) => c.sectionGroup === 'health-information'
                  ).map((category) => (
                    <Link
                      key={category.id}
                      to={category.route}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-[#E1E8ED] hover:bg-[#1B365D]"
                    >
                      <CategoryIcon name={category.iconName} className="h-4 w-4 text-[#159A96]" />
                      <span>{category.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
