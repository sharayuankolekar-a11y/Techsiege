import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  MessageSquare,
  SlidersHorizontal,
} from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { PLATFORM_CATEGORIES } from '../utils/platformCategories';
import { MainLayout } from './MainLayout';

export function SectionLayout({ categoryId, children }) {
  const category =
    PLATFORM_CATEGORIES.find((item) => item.id === categoryId) ||
    PLATFORM_CATEGORIES[0];

  const relatedCategories = PLATFORM_CATEGORIES.filter(
    (item) =>
      item.id !== category.id &&
      item.sectionGroup === category.sectionGroup
  ).slice(0, 3);

  return (
    <MainLayout>
      {/* Clinical Navy Support Area Header */}
      <section
        aria-labelledby="section-page-title"
        className="border-b border-[#284973] bg-[#142B4A] text-[#FFFFFF]"
      >
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#C6D4E3]"
            >
              <Link to="/" className="hover:text-[#FFFFFF] hover:underline">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#7A94B2]" aria-hidden="true" />
              <Link to="/#user-sections" className="hover:text-[#FFFFFF] hover:underline">
                Support Areas
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#7A94B2]" aria-hidden="true" />
              <span className="font-semibold text-[#DDF3F0]">{category.shortTitle}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/#user-sections"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#2C4F7B] bg-[#1B365D] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#245B85]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
                <span>All Support Areas</span>
              </Link>

              <Link
                to="/accessibility"
                state={{ from: category.route }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#2C4F7B] bg-[#1B365D] px-3 py-1.5 text-xs font-semibold text-[#DDF3F0] transition-colors hover:bg-[#245B85]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
                <span>Display &amp; Audio Settings</span>
              </Link>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#2C4F7B] bg-[#1B365D] text-[#159A96]">
              <CategoryIcon name={category.iconName} className="h-6 w-6" />
            </span>

            <div className="max-w-3xl">
              <span className="inline-flex rounded-full border border-[#2C4F7B] bg-[#1B365D] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#DDF3F0]">
                {category.sectionGroupLabel}
              </span>
              <h1
                id="section-page-title"
                className="mt-2.5 text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl"
              >
                {category.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#C6D4E3] sm:text-base">
                {category.description}
              </p>
            </div>
          </div>

          {/* Section Switcher Tab Bar */}
          <nav
            aria-label="Switch between support sections"
            className="mt-6 flex gap-1 overflow-x-auto border-t border-[#284973] pt-1.5"
          >
            {PLATFORM_CATEGORIES.map((item) => {
              const active = item.id === category.id;
              return (
                <Link
                  key={item.id}
                  to={item.route}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#159A96] bg-[#1B365D] text-[#FFFFFF]'
                      : 'border-transparent text-[#C6D4E3] hover:text-[#FFFFFF]'
                  }`}
                >
                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#159A96]" aria-hidden="true" />
                  )}
                  <span>{item.shortTitle}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Main Clinical Light Workspace */}
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
        {children}

        {/* Accessible Navigation Back to Support Areas & Related Resources */}
        <section
          aria-labelledby="related-support-heading"
          className="rounded-xl border border-[#E1E8ED] bg-[#FFFFFF] p-6"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-[#E1E8ED] pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 id="related-support-heading" className="text-base font-bold text-[#172B3A]">
                Related Support &amp; Platform Tools
              </h2>
              <p className="mt-0.5 text-xs text-[#516170]">
                Navigate smoothly between related sections, learning tools, and staff communication.
              </p>
            </div>

            <Link
              to="/#user-sections"
              className="ab-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 self-start rounded-lg px-3.5 py-1.5 text-xs font-semibold sm:self-center"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#245B85]" aria-hidden="true" />
              <span>Back to Support Areas</span>
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {relatedCategories.map((rel) => (
              <Link
                key={rel.id}
                to={rel.route}
                className="flex flex-col justify-between rounded-lg border border-[#E1E8ED] bg-[#F3F6F8] p-3.5 transition-colors hover:border-[#245B85] hover:bg-[#FFFFFF]"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${rel.accentBg} ${rel.accentText}`}
                  >
                    <CategoryIcon name={rel.iconName} className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-bold text-[#172B3A]">{rel.title}</span>
                </div>
                <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#245B85]">
                  <span>Open</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </Link>
            ))}

            <Link
              to="/knowledge-hub"
              className="flex flex-col justify-between rounded-lg border border-[#A8DFD8] bg-[#DDF3F0]/60 p-3.5 transition-colors hover:bg-[#DDF3F0]"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#142B4A] text-[#FFFFFF]">
                  <BookOpen className="h-4 w-4 text-[#159A96]" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold text-[#172B3A]">Knowledge Hub</span>
              </div>
              <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D6E6B]">
                <span>ISL &amp; Hospital Guides</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </Link>

            <Link
              to="/patient/dashboard"
              className="flex flex-col justify-between rounded-lg border border-[#E1E8ED] bg-[#E8EEF3]/70 p-3.5 transition-colors hover:border-[#245B85] hover:bg-[#FFFFFF]"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#245B85] text-[#FFFFFF]">
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold text-[#172B3A]">Patient Bridge</span>
              </div>
              <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#245B85]">
                <span>Message Staff</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
