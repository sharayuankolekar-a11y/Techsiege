import { Link } from 'react-router-dom';
import { Activity, SlidersHorizontal } from 'lucide-react';
import { PLATFORM_CATEGORIES } from '../utils/platformCategories';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F294A] text-white">
                <Activity className="h-5 w-5 text-sky-300" aria-hidden="true" />
              </span>
              <span className="text-base font-bold text-[#0F294A]">
                Accessibility Bridge
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              A unified healthcare and accessibility platform structured into eight dedicated user-group modules alongside real-time patient–staff communication tools.
            </p>
            <p className="mt-3 text-xs font-medium text-slate-500">
              Informational &amp; assistive workspace only — not a substitute for professional medical diagnosis or emergency care.
            </p>
          </div>

          <div className="md:col-span-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Support &amp; Accessibility Sections
            </h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PLATFORM_CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    to={category.route}
                    className="text-sm font-medium text-slate-700 transition-colors hover:text-[#0F294A] hover:underline"
                  >
                    {category.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Platform Tools
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/" className="font-medium text-slate-700 hover:text-[#0F294A] hover:underline">
                  Landing Home
                </Link>
              </li>
              <li>
                <Link to="/patient" className="font-medium text-slate-700 hover:text-[#0F294A] hover:underline">
                  Patient / Visitor Bridge
                </Link>
              </li>
              <li>
                <Link to="/staff" className="font-medium text-slate-700 hover:text-[#0F294A] hover:underline">
                  Staff Operations Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/accessibility"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0D7A73] hover:underline"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Accessibility Settings</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>Accessibility Bridge &middot; Multi-User Healthcare &amp; Accessibility Platform</p>
          <p>Modular Architecture &middot; Phase 1 UI &amp; Navigation Foundation</p>
        </div>
      </div>
    </footer>
  );
}
