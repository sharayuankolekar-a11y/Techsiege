import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Hospital,
  MessageSquare,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  X,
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
        className="ab-hero-float rounded-3xl border border-[#2C4F7B]/85 bg-[#1B365D]/70 p-3 shadow-xl shadow-[#0A182B]/30 sm:p-4"
      >
        {/* Simple medical dashboard-style panel */}
        <div className="overflow-hidden rounded-2xl border border-[#E1E8ED] bg-[#FFFFFF] shadow-md">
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
              <span className="ab-ready-dot h-2 w-2 rounded-full bg-[#159A96]" />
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

                {/* Clean medical heartbeat / ECG baseline */}
                <path
                  d="M12 52 H78 L92 46 L104 52 H130 L142 36 L154 74 L168 18 L182 64 L194 52 H242 L254 46 L266 52 H296 L308 38 L320 70 L334 24 L346 60 L358 52 H404"
                  stroke="#245B85"
                  strokeOpacity="0.35"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Subtle flowing teal ECG signal */}
                <path
                  d="M12 52 H78 L92 46 L104 52 H130 L142 36 L154 74 L168 18 L182 64 L194 52 H242 L254 46 L266 52 H296 L308 38 L320 70 L334 24 L346 60 L358 52 H404"
                  stroke="#159A96"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="ab-ecg-flow"
                />
                <circle cx="404" cy="52" r="4.5" fill="#159A96" />
                <circle cx="404" cy="52" r="8.5" fill="#159A96" fillOpacity="0.2" className="ab-ready-dot" />
              </svg>
            </div>

            {/* Three Small Rounded Information Cards */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="ab-hero-mini-card rounded-xl border border-[#E1E8ED] bg-[#FFFFFF] p-3.5">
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

              <div className="ab-hero-mini-card rounded-xl border border-[#E1E8ED] bg-[#FFFFFF] p-3.5">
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

              <div className="ab-hero-mini-card rounded-xl border border-[#E1E8ED] bg-[#FFFFFF] p-3.5">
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
  const [supportSearch, setSupportSearch] = useState('');
  const [supportGroupFilter, setSupportGroupFilter] = useState('all');

  const filteredSupportCategories = useMemo(() => {
    const query = supportSearch.trim().toLowerCase();
    return PLATFORM_CATEGORIES.filter((cat) => {
      if (supportGroupFilter !== 'all' && cat.sectionGroup !== supportGroupFilter) {
        return false;
      }
      if (!query) return true;
      return (
        cat.title.toLowerCase().includes(query) ||
        cat.description.toLowerCase().includes(query) ||
        cat.group.toLowerCase().includes(query) ||
        (cat.highlights || []).some((h) => h.toLowerCase().includes(query))
      );
    });
  }, [supportGroupFilter, supportSearch]);

  const accessibilityAreas = filteredSupportCategories.filter(
    (c) => c.sectionGroup === 'accessibility-communication'
  );
  const healthAreas = filteredSupportCategories.filter(
    (c) => c.sectionGroup === 'health-information'
  );
  const hasSupportFilters =
    supportGroupFilter !== 'all' || supportSearch.trim().length > 0;

  return (
    <MainLayout navVariant="landing">
      {/* Clean Two-Column Clinical Hero (Dark Navy-Blue Gradient) */}
      <section className="ab-hero-gradient border-b border-[#284973] text-[#FFFFFF]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12">
          <div className="ab-hero-enter lg:col-span-6">
            <span className="ab-badge-gentle inline-flex items-center gap-2 rounded-full border border-[#2C4F7B] bg-[#1B365D]/90 px-3.5 py-1 text-xs font-semibold text-[#DDF3F0]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#159A96]" aria-hidden="true" />
              <span>Healthcare &amp; Accessibility Platform</span>
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl sm:leading-[1.16] lg:text-[42px]">
              Accessible Healthcare Support, Tailored to Every Individual.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#D3DFEC] sm:text-lg">
              Accessibility Bridge helps patients communicate with healthcare staff through visual communication, simple learning resources and accessible support tools.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#user-sections"
                className="ab-hero-cta inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0F827E] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] shadow-sm hover:bg-[#0D6E6B] hover:shadow-md"
              >
                <span>Explore Support Sections</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <Link
                to="/patient/dashboard"
                className="ab-hero-cta inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#3C6696] bg-[#1B365D]/90 px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:border-[#6292C5] hover:bg-[#245B85]"
              >
                <MessageSquare className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
                <span>Patient Communication Bridge</span>
              </Link>
            </div>

            <div className="mt-4">
              <Link
                to="/accessibility"
                className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-[#DDF3F0] hover:text-[#FFFFFF] hover:underline"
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

      {/* Support Areas Discovery Directory */}
      <section
        id="user-sections"
        aria-labelledby="categories-heading"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#E1E8ED] pb-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6B]">
              Support Areas Directory
            </p>
            <h2
              id="categories-heading"
              className="mt-1 text-2xl font-bold tracking-tight text-[#172B3A]"
            >
              Support Areas &amp; Health Information
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#516170] sm:text-base">
              Choose an accessibility communication workspace or a plain-language health information area tailored to your needs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-initial">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#637381]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={supportSearch}
                onChange={(e) => setSupportSearch(e.target.value)}
                placeholder="Search support areas..."
                aria-label="Search support areas"
                className="ab-input w-full rounded-lg py-2 pl-9 pr-3 text-sm sm:w-56"
              />
            </div>

            {hasSupportFilters && (
              <button
                type="button"
                onClick={() => {
                  setSupportSearch('');
                  setSupportGroupFilter('all');
                }}
                className="ab-btn-secondary inline-flex min-h-[40px] items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Group Filter Buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Support Areas (8)' },
              {
                id: 'accessibility-communication',
                label: 'Accessibility & Communication (5)',
              },
              { id: 'health-information', label: 'Health Information (3)' },
            ].map((tab) => {
              const active = supportGroupFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSupportGroupFilter(tab.id)}
                  className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#245B85] bg-[#245B85] text-[#FFFFFF]'
                      : 'border-[#E1E8ED] bg-[#FFFFFF] text-[#516170] hover:bg-[#E8EEF3]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium text-[#637381]">
            Informational &amp; assistive tools only — not medical diagnosis
          </span>
        </div>

        {filteredSupportCategories.length === 0 ? (
          <div className="ab-card mt-6 rounded-xl p-8 text-center">
            <p className="text-base font-semibold text-[#172B3A]">
              No support areas match &ldquo;{supportSearch}&rdquo;
            </p>
            <p className="mt-1 text-sm text-[#516170]">
              Reset the filter to view all eight accessibility and health support areas.
            </p>
            <button
              type="button"
              onClick={() => {
                setSupportSearch('');
                setSupportGroupFilter('all');
              }}
              className="ab-btn-primary mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show All Support Areas</span>
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-10">
            {accessibilityAreas.length > 0 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-[#172B3A]">
                      Accessibility &amp; Communication
                    </h3>
                    <p className="text-xs text-[#516170]">
                      Sensory-friendly, neurodiversity, sign-language, screen-reader, and Braille communication tools.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {accessibilityAreas.map((category) => (
                    <Link
                      key={category.id}
                      to={category.route}
                      className="ab-card group flex flex-col justify-between rounded-xl p-5 transition-colors hover:border-[#245B85]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-lg ${category.accentBg} ${category.accentText}`}
                          >
                            <CategoryIcon name={category.iconName} className="h-5 w-5" />
                          </span>
                          <span className="rounded-md bg-[#F3F6F8] px-2.5 py-0.5 text-[11px] font-semibold text-[#516170]">
                            {category.group}
                          </span>
                        </div>

                        <h4 className="mt-4 text-base font-bold text-[#172B3A] group-hover:text-[#245B85]">
                          {category.title}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#516170]">
                          {category.description}
                        </p>

                        {category.highlights?.length > 0 && (
                          <ul className="mt-3 space-y-1 text-xs text-[#637381]">
                            {category.highlights.slice(0, 2).map((hl) => (
                              <li key={hl} className="flex items-center gap-1.5">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#159A96]" aria-hidden="true" />
                                <span>{hl}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B85] group-hover:underline">
                        <span>Open {category.shortTitle} Support</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {healthAreas.length > 0 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-[#172B3A]">
                      Health Information &amp; Personal Logs
                    </h3>
                    <p className="text-xs text-[#516170]">
                      Plain-language health guidance, vital tracking logs, and emergency awareness checklists.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {healthAreas.map((category) => (
                    <Link
                      key={category.id}
                      to={category.route}
                      className="ab-card group flex flex-col justify-between rounded-xl p-5 transition-colors hover:border-[#245B85]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-lg ${category.accentBg} ${category.accentText}`}
                          >
                            <CategoryIcon name={category.iconName} className="h-5 w-5" />
                          </span>
                          <span className="rounded-md bg-[#F3F6F8] px-2.5 py-0.5 text-[11px] font-semibold text-[#516170]">
                            {category.group}
                          </span>
                        </div>

                        <h4 className="mt-4 text-base font-bold text-[#172B3A] group-hover:text-[#245B85]">
                          {category.title}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#516170]">
                          {category.description}
                        </p>

                        {category.highlights?.length > 0 && (
                          <ul className="mt-3 space-y-1 text-xs text-[#637381]">
                            {category.highlights.slice(0, 2).map((hl) => (
                              <li key={hl} className="flex items-center gap-1.5">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#159A96]" aria-hidden="true" />
                                <span>{hl}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B85] group-hover:underline">
                        <span>Open {category.shortTitle}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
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
