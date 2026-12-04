import { Link } from 'react-router-dom';
import { ChevronRight, SlidersHorizontal } from 'lucide-react';
import { PLATFORM_CATEGORIES } from '../utils/platformCategories';
import { MainLayout } from './MainLayout';

export function SectionLayout({ categoryId, children }) {
  const category =
    PLATFORM_CATEGORIES.find((item) => item.id === categoryId) ||
    PLATFORM_CATEGORIES[0];

  return (
    <MainLayout>
      {/* Clinical Navy Workspace Header */}
      <section
        aria-labelledby="section-page-title"
        className="border-b border-[#284973] bg-[#142B4A] text-[#FFFFFF]"
      >
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#B8C7D9]"
            >
              <Link to="/" className="hover:text-[#FFFFFF] hover:underline">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#7A94B2]" aria-hidden="true" />
              <span>{category.group}</span>
              <ChevronRight className="h-3.5 w-3.5 text-[#7A94B2]" aria-hidden="true" />
              <span className="font-semibold text-[#DDF3F0]">{category.shortTitle}</span>
            </nav>

            <Link
              to="/accessibility"
              state={{ from: category.route }}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2C4F7B] bg-[#1B365D] px-3 py-1.5 text-xs font-semibold text-[#DDF3F0] transition-colors hover:bg-[#234473]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#159A96]" aria-hidden="true" />
              <span>Display &amp; Audio Settings</span>
            </Link>
          </div>

          <div className="mt-5 max-w-3xl">
            <h1
              id="section-page-title"
              className="text-2xl font-semibold tracking-tight text-[#FFFFFF] sm:text-3xl"
            >
              {category.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#C6D4E3] sm:text-base">
              {category.description}
            </p>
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
                  className={`shrink-0 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#159A96] bg-[#1B365D] text-[#FFFFFF]'
                      : 'border-transparent text-[#B8C7D9] hover:text-[#FFFFFF]'
                  }`}
                >
                  {item.shortTitle}
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Main Clinical Light Workspace */}
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </div>
    </MainLayout>
  );
}
