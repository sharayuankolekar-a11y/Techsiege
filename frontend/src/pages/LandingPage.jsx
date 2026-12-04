import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Hospital,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { HeroIllustration } from '../components/HeroIllustration';
import { MainLayout } from '../layouts/MainLayout';
import { PLATFORM_CATEGORIES } from '../utils/platformCategories';

export function LandingPage() {
  return (
    <MainLayout navVariant="landing">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-sky-50/70 via-white to-[#f6f8fb]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="ab-animate-in lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F294A] shadow-2xs">
              <ShieldCheck className="h-4 w-4 text-[#0D7A73]" aria-hidden="true" />
              Unified Healthcare &amp; Accessibility Platform
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#0F294A] sm:text-5xl sm:leading-[1.12]">
              Accessible Healthcare Support, Tailored to Every Individual.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Accessibility Bridge brings together eight dedicated support spaces for neurodivergent, sensory-disabled, and chronic-care communities alongside real-time patient–staff communication tools. Choose your section below to enter an environment built around how you communicate, track health, and navigate care.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#user-sections"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#173a66]"
              >
                <span>Explore All 8 Sections</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <Link
                to="/patient"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-5 py-3 text-base font-semibold text-[#0D7A73] transition-colors hover:bg-teal-100"
              >
                <span>Patient Communication Bridge</span>
              </Link>

              <Link
                to="/accessibility"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>Display &amp; Audio Settings</span>
              </Link>
            </div>
          </div>

          <div className="ab-animate-in lg:col-span-5">
            <HeroIllustration />
          </div>
        </div>
      </section>

      {/* Eight User Categories Grid */}
      <section
        id="user-sections"
        aria-labelledby="categories-heading"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D7A73]">
              8 Dedicated Support Spaces
            </span>
            <h2
              id="categories-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F294A] sm:text-3xl"
            >
              Choose Your Healthcare &amp; Accessibility Section
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Each section provides purpose-built interfaces, clear language, and modular architecture prepared for future Phase 2 assistive AI capabilities.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
            <Cpu className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
            <span>Phase 1 UI Foundation &middot; Modular Navigation</span>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PLATFORM_CATEGORIES.map((category, index) => (
            <article
              key={category.id}
              style={{ animationDelay: `${index * 45}ms` }}
              className={`ab-card ab-animate-in group flex flex-col justify-between rounded-2xl bg-gradient-to-b ${category.gradient} p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border ${category.accentBorder} ${category.accentBg} ${category.accentText}`}
                  >
                    <CategoryIcon name={category.iconName} className="h-6 w-6" />
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${category.badgeBg}`}
                  >
                    0{index + 1}
                  </span>
                </div>

                <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {category.group}
                </p>
                <h3 className="mt-1 text-lg font-bold text-[#0F294A]">
                  {category.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {category.description}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-slate-200/70 pt-3">
                  {category.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs font-medium text-slate-700"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D7A73]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <Link
                  to={category.route}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173a66]"
                >
                  <span>Enter {category.shortTitle}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Existing Live Patient-Staff Communication Bridge */}
      <section className="border-t border-slate-200 bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
              Hospital &amp; Clinic Communication Bridge
            </span>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F294A]">
              Real-Time Patient &amp; Staff Communication Workspace
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Use our existing clinical communication tools for immediate pictogram, text, and speech-supported messaging between visitors and hospital staff.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="ab-card flex flex-col justify-between rounded-2xl p-6 shadow-xs sm:p-8">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-[#0D7A73]">
                  <UserRound className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-2xl font-bold text-slate-900">
                  Patient / Visitor Bridge
                </h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600">
                  Tap clear pictogram cards, type or dictate custom messages, and hear calm staff responses read aloud.
                </p>
              </div>

              <div className="mt-7">
                <Link
                  to="/patient"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#173a66] sm:w-auto"
                >
                  <span>Start Communicating</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="ab-card flex flex-col justify-between rounded-2xl p-6 shadow-xs sm:p-8">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
                  <Hospital className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-2xl font-bold text-slate-900">
                  Hospital / Staff Dashboard
                </h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600">
                  Review incoming visitor requests, see plain-language clarifications, and reply in clear, structured steps.
                </p>
              </div>

              <div className="mt-7">
                <Link
                  to="/staff"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0D7A73] px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#0b655f] sm:w-auto"
                >
                  <span>Open Staff Dashboard</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
