import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Hospital,
  MessageSquare,
  SlidersHorizontal,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layouts/MainLayout';
import { PLATFORM_CATEGORIES } from '../utils/platformCategories';

function HealthcareHeroIllustration() {
  return (
    <figure
      role="img"
      aria-label="Illustration of an accessible healthcare communication panel showing a clean medical heartbeat ECG line and three support highlights: Visual Bridge, Plain Language, and Sensory Access."
      className="relative mx-auto w-full max-w-xl"
    >
      {/* Subtle rounded backdrop accent */}
      <div
        aria-hidden="true"
        className="rounded-3xl border border-[#DCE6EE] bg-[#E8EEF3]/70 p-3 sm:p-4"
      >
        {/* Simple medical dashboard-style panel */}
        <div className="overflow-hidden rounded-2xl border border-[#E1E8ED] bg-[#FFFFFF] shadow-sm">
          {/* Navy-blue panel header */}
          <div className="flex items-center justify-between gap-3 bg-[#142B4A] px-5 py-3.5 text-[#FFFFFF]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#159A96] text-[#FFFFFF]">
                <Activity className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#FFFFFF]">
                  Care Communication Monitor
                </p>
                <p className="text-[11px] text-[#C6D4E3]">
                  Patient &amp; Staff Accessibility View
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#159A96]/50 bg-[#1B365D] px-2.5 py-1 text-[11px] font-semibold text-[#DDF3F0]">
              <span className="h-2 w-2 rounded-full bg-[#159A96]" />
              <span>Ready</span>
            </span>
          </div>

          <div className="p-4 sm:p-5">
            {/* Medical Heartbeat / ECG Waveform Well */}
            <div className="rounded-xl border border-[#E1E8ED] bg-[#F3F6F8] p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#172B3A]">
                  Clinical Continuity Signal
                </span>
                <span className="rounded-md bg-[#DDF3F0] px-2 py-0.5 text-[11px] font-semibold text-[#0D6E6B]">
                  Calm &amp; Clear
                </span>
              </div>

              <svg
                viewBox="0 0 420 92"
                className="h-20 w-full sm:h-24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Subtle clinical monitor grid lines */}
                <line x1="0" y1="22" x2="420" y2="22" stroke="#E1E8ED" strokeWidth="1" />
                <line x1="0" y1="48" x2="420" y2="48" stroke="#E1E8ED" strokeWidth="1" />
                <line x1="0" y1="74" x2="420" y2="74" stroke="#E1E8ED" strokeWidth="1" />
                <line x1="84" y1="6" x2="84" y2="86" stroke="#E1E8ED" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="210" y1="6" x2="210" y2="86" stroke="#E1E8ED" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="336" y1="6" x2="336" y2="86" stroke="#E1E8ED" strokeWidth="1" strokeDasharray="3 3" />

                {/* Clean medical heartbeat / ECG trace */}
                <path
                  d="M12 52 H78 L92 46 L104 52 H130 L142 36 L154 74 L168 18 L182 64 L194 52 H242 L254 46 L266 52 H296 L308 38 L320 70 L334 24 L346 60 L358 52 H404"
                  stroke="#245B85"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Teal highlight accent over primary pulse segment */}
                <path
                  d="M130 52 L142 36 L154 74 L168 18 L182 64 L194 52 H242"
                  stroke="#159A96"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="404" cy="52" r="4.5" fill="#159A96" />
                <circle cx="404" cy="52" r="8.5" fill="#159A96" fillOpacity="0.18" />
              </svg>
            </div>

            {/* Three Small Rounded Information Cards */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#E1E8ED] bg-[#FFFFFF] p-3.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#DDF3F0] text-[#0D6E6B]">
                  <MessageSquare className="h-4 w-4" />
                </span>
                <p className="mt-2.5 text-xs font-bold text-[#172B3A]">
                  Visual Bridge
                </p>
                <p className="mt-0.5 text-[11px] text-[#637381]">
                  Pictograms &amp; voice
                </p>
              </div>

              <div className="rounded-xl border border-[#E1E8ED] bg-[#FFFFFF] p-3.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8EEF3] text-[#245B85]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <p className="mt-2.5 text-xs font-bold text-[#172B3A]">
                  Plain Language
                </p>
                <p className="mt-0.5 text-[11px] text-[#637381]">
                  Clear staff replies
                </p>
              </div>

              <div className="rounded-xl border border-[#E1E8ED] bg-[#FFFFFF] p-3.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#DDF3F0] text-[#0D6E6B]">
                  <SlidersHorizontal className="h-4 w-4" />
                </span>
                <p className="mt-2.5 text-xs font-bold text-[#172B3A]">
                  Sensory Access
                </p>
                <p className="mt-0.5 text-[11px] text-[#637381]">
                  Audio, scale &amp; ISL
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

export function LandingPage() {
  const { role } = useAuth();
  const staffDestination = role === 'patient' ? '/staff-access' : '/staff/dashboard';

  return (
    <MainLayout navVariant="landing">
      {/* Clean Two-Column Clinical Hero */}
      <section className="border-b border-[#E1E8ED] bg-[#F3F6F8]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A8DFD8] bg-[#DDF3F0] px-3.5 py-1 text-xs font-semibold text-[#0D6E6B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#159A96]" aria-hidden="true" />
              <span>Healthcare &amp; Accessibility Platform</span>
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#172B3A] sm:text-4xl sm:leading-[1.16] lg:text-[42px]">
              Accessible Healthcare Support, Tailored to Every Individual.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#516170] sm:text-lg">
              Accessibility Bridge helps patients communicate with healthcare staff through visual communication, simple learning resources and accessible support tools.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#user-sections"
                className="ab-btn-primary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
              >
                <span>Explore Support Sections</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <Link
                to="/patient/dashboard"
                className="ab-btn-secondary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
              >
                <MessageSquare className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
                <span>Patient Communication Bridge</span>
              </Link>
            </div>

            <div className="mt-4">
              <Link
                to="/accessibility"
                className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-[#245B85] hover:text-[#142B4A] hover:underline"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
                <span>Display &amp; Audio Settings</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HealthcareHeroIllustration />
          </div>
        </div>
      </section>

      {/* Clinical Communication Flow Strip */}
      <section className="border-b border-[#E1E8ED] bg-[#FFFFFF]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-[#E1E8ED] px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="flex items-start gap-3.5 py-5 md:pr-6">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#DDF3F0] text-[#0D6E6B]">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6B]">
                Step 1 &middot; Patient Input
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#172B3A]">
                Pictograms, text, or voice requests
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 py-5 md:px-6">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8EEF3] text-[#245B85]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#245B85]">
                Step 2 &middot; AI Clarification
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#172B3A]">
                One-tap plain-language step conversion
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 py-5 md:pl-6">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#DDF3F0] text-[#0D6E6B]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6B]">
                Step 3 &middot; Verified Loop
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#172B3A]">
                Patient confirmation &amp; clarification loop
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Eight Support Spaces — Clean Hairline Directory */}
      <section
        id="user-sections"
        aria-labelledby="categories-heading"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
      >
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6B]">
              Specialized Support Directory
            </p>
            <h2
              id="categories-heading"
              className="mt-1 text-xl font-bold tracking-tight text-[#172B3A] sm:text-2xl"
            >
              Eight Accessibility &amp; Care Workspaces
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#516170] sm:text-base">
              Select a workspace tailored to sensory, cognitive, communication, or chronic-care preferences.
            </p>
          </div>
          <span className="text-xs font-medium text-[#637381]">
            Non-diagnostic assistive workspaces
          </span>
        </div>

        <div className="ab-card mt-6 grid grid-cols-1 overflow-hidden rounded-xl sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORM_CATEGORIES.map((category, index) => (
            <Link
              key={category.id}
              to={category.route}
              className="group flex flex-col justify-between border-b border-[#E1E8ED] bg-[#FFFFFF] p-5 transition-colors hover:bg-[#F3F6F8] sm:border-r sm:[&:nth-child(2n)]:border-r-0 sm:[&:nth-last-child(-n+2)]:border-b-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(4n)]:border-r-0 lg:[&:nth-last-child(-n+4)]:border-b-0"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${category.accentBg} ${category.accentText}`}
                  >
                    <CategoryIcon name={category.iconName} className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#637381]">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-semibold text-[#172B3A] group-hover:text-[#245B85]">
                  {category.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#516170]">
                  {category.description}
                </p>
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B85]">
                <span>Open {category.shortTitle}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Navy-Blue & Light Feature Spotlight */}
      <section className="border-t border-[#E1E8ED] bg-[#FFFFFF] py-12">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:px-6 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-xl border border-[#284973] bg-[#142B4A] p-6 text-[#FFFFFF]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#DDF3F0]">
                Educational Platform
              </p>
              <h2 className="mt-1.5 text-lg font-bold text-[#FFFFFF]">
                Indian Sign Language &amp; Hospital Communication Knowledge Hub
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#C6D4E3]">
                Study beginner ISL modules with ISLRTC attribution, browse trilingual visual cards in English, Kannada, and Hindi, check understanding with quizzes, and ask the AI Learning Assistant.
              </p>
            </div>
            <Link
              to="/knowledge-hub"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#DDF3F0] hover:text-[#FFFFFF] hover:underline"
            >
              <BookOpen className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
              <span>Explore Knowledge Hub</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[#E1E8ED] bg-[#F3F6F8] p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#245B85]">
                Clinical Communication Bridge
              </p>
              <h2 className="mt-1.5 text-lg font-bold text-[#172B3A]">
                Real-Time Patient &amp; Staff Coordination
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#516170]">
                Visitors send pictogram and voice-assisted requests; staff reply in plain language with one-tap AI simplification and closed-loop confirmation feedback.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-5">
              <Link
                to="/patient/dashboard"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245B85] hover:underline"
              >
                <UserRound className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
                <span>Patient View</span>
              </Link>
              <Link
                to={staffDestination}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245B85] hover:underline"
              >
                <Hospital className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
                <span>Staff Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
