import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PLATFORM_CATEGORIES } from '../utils/platformCategories';

export function Footer() {
  const { role } = useAuth();
  const staffDestination = role === 'patient' ? '/staff-access' : '/staff/dashboard';
  return (
    <footer className="border-t border-[#284973] bg-[#142B4A] py-10 text-[#FFFFFF]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-base font-semibold text-[#FFFFFF] hover:opacity-90"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded bg-[#159A96] text-[#FFFFFF]">
                <Activity className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Accessibility Bridge</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#C6D4E3]">
              Healthcare communication, assistive support modules, and inclusive learning resources built for clinical clarity and ease of access.
            </p>
            <p className="mt-3 text-xs text-[#9AB0C7]">
              Informational &amp; assistive workspace only — not a substitute for clinical diagnosis or emergency care.
            </p>
          </div>

          <div className="md:col-span-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#9AB0C7]">
              Support Areas
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {PLATFORM_CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    to={category.route}
                    className="text-[#D6E1EC] transition-colors hover:text-[#FFFFFF] hover:underline"
                  >
                    {category.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#9AB0C7]">
              Platform
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/" className="text-[#D6E1EC] hover:text-[#FFFFFF] hover:underline">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/knowledge-hub"
                  className="font-semibold text-[#DDF3F0] hover:text-[#FFFFFF] hover:underline"
                >
                  Knowledge Hub
                </Link>
              </li>
              <li>
                <Link
                  to="/patient/dashboard"
                  className="text-[#D6E1EC] hover:text-[#FFFFFF] hover:underline"
                >
                  Patient Bridge
                </Link>
              </li>
              <li>
                <Link to={staffDestination} className="text-[#D6E1EC] hover:text-[#FFFFFF] hover:underline">
                  Staff Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/accessibility"
                  className="text-[#D6E1EC] hover:text-[#FFFFFF] hover:underline"
                >
                  Accessibility Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[#284973] pt-5 text-xs text-[#9AB0C7] sm:flex-row sm:items-center">
          <p>Accessibility Bridge &middot; Clinical Healthcare &amp; Communication Platform</p>
          <p>WCAG-Mindful Interface &middot; Non-Diagnostic Assistive Tools</p>
        </div>
      </div>
    </footer>
  );
}
